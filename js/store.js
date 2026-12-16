/**
 * In-memory copy of every table, backed by IndexedDB, plus the outbox of
 * unsent writes. Screens read from here and never wait for the network.
 *
 * Local rows carry two extra fields that never go to the server:
 *   _srv      the server's updated_at for this row (used for conflict checks)
 *   _pending  true while a local change hasn't been confirmed by the server
 */
const Store = (() => {
  const TABLES = ['MenuCategories', 'MenuItems', 'Bills', 'BillItems', 'BillPayments', 'Expenses', 'DayCloses', 'Settings'];

  const data = Object.fromEntries(TABLES.map(t => [t, new Map()]));
  let outbox = [];
  const listeners = new Set();
  let emitQueued = false;
  const changedTables = new Set();
  /** How many times a Paid repair was queued after the sheet sent the bill back as Open. */
  const paidRepairs = new Map();

  const isDeleted = r => r.is_deleted === true || r.is_deleted === 'TRUE';

  function emit(table) {
    changedTables.add(table);
    if (emitQueued) return;
    emitQueued = true;
    queueMicrotask(() => {
      emitQueued = false;
      const tables = new Set(changedTables);
      changedTables.clear();
      listeners.forEach(fn => { try { fn(tables); } catch (e) { console.error(e); } });
    });
  }

  /** Merged data of all unsent ops for a row, so server rows don't hide local edits. */
  function pendingPatch(t, id) {
    let patch = null;
    outbox.forEach(op => { if (op.t === t && op.id === id) patch = Object.assign(patch || {}, op.data); });
    return patch;
  }

  async function load() {
    const [rows, ops] = await Promise.all([DB.allRows(), DB.outboxAll()]);
    rows.forEach(r => { if (data[r.t]) data[r.t].set(r.d.id, r.d); });
    outbox = ops.map(op => ({ ...op, inflight: false })).sort((a, b) => a.seq - b.seq);
    TABLES.forEach(emit);
  }

  function list(t, { includeDeleted = false } = {}) {
    const out = [];
    data[t].forEach(r => { if (includeDeleted || !isDeleted(r)) out.push(r); });
    return out;
  }

  function get(t, id) {
    return data[t].get(id) || null;
  }

  /**
   * Creates (no id, or unknown id) or updates a row. The change shows on screen
   * at once and is queued for the server.
   */
  async function save(t, patch) {
    return (await saveMany([[t, patch]]))[0];
  }

  /**
   * Saves several rows as one local step (a bill and its new line, a payment
   * and the paid status). They reach the server in the order given.
   */
  async function saveMany(entries) {
    const now = U.nowIso();
    const prepared = entries.map(([t, patch]) => {
      if (!data[t]) throw new Error('Unknown table ' + t);
      const id = patch.id || U.uuid();
      const current = data[t].get(id);
      const clean = { ...patch };
      delete clean.id;
      const row = { ...(current || {}), ...clean, id, updated_at: now, _pending: true };
      if (!current) {
        row.created_at = now;
        row.is_deleted = false;
      }
      data[t].set(id, row);
      return { t, id, row, type: current ? 'update' : 'create', clean };
    });
    const merged = new Set();
    const fresh = [];
    prepared.forEach(p => {
      // Paying must stay its own op, after the payment. Folding it into the
      // earlier "create bill" would tell the sheet the bill is paid before
      // the payment exists, and the sheet would leave it Open.
      const terminal = p.t === 'Bills' && (p.clean.status === 'Paid' || p.clean.status === 'Void');
      const waiting = fresh.find(op => op.t === p.t && op.id === p.id)
        || outbox.find(op => op.t === p.t && op.id === p.id && !op.inflight);
      if (waiting && (!terminal || waiting.data.status === p.clean.status)) {
        Object.assign(waiting.data, p.clean);
        if (waiting.seq != null) merged.add(waiting);
      } else {
        fresh.push({ t: p.t, id: p.id, type: p.type, data: { ...p.clean }, at: now });
      }
    });
    const mergedOps = [...merged];
    const [, seqs] = await Promise.all([
      DB.putRows(prepared.map(p => [p.t, p.row])),
      DB.outboxPutMany([...mergedOps.map(strip), ...fresh])
    ]);
    fresh.forEach((op, i) => { op.seq = seqs[mergedOps.length + i]; op.inflight = false; outbox.push(op); });
    prepared.forEach(p => emit(p.t));
    Sync.kick();
    return prepared.map(p => p.row);
  }

  function remove(t, id) {
    return save(t, { id, is_deleted: true });
  }

  /** Hides rows on this device without sending an edit the sheet would reject. */
  async function bury(keys) {
    const writes = [];
    const tables = new Set();
    keys.forEach(key => {
      const cut = key.indexOf(':');
      if (cut < 0) return;
      const t = key.slice(0, cut);
      const id = key.slice(cut + 1);
      const row = data[t] && data[t].get(id);
      if (!row || isDeleted(row)) return;
      row.is_deleted = true;
      writes.push([t, row]);
      tables.add(t);
    });
    if (writes.length) await DB.putRows(writes);
    tables.forEach(emit);
  }

  function trialBuried() {
    return false;
  }

  const strip = op => { const { inflight, ...rest } = op; return rest; };

  function takeOutbox(n) {
    const batch = outbox.filter(op => !op.inflight).slice(0, n);
    batch.forEach(op => { op.inflight = true; });
    return batch;
  }

  function releaseOutbox(ops) {
    ops.forEach(op => { op.inflight = false; });
  }

  async function finishOps(ops) {
    const done = new Set(ops.map(op => op.seq));
    outbox = outbox.filter(o => !done.has(o.seq));
    await DB.outboxDeleteMany([...done]);
  }

  /** Payments already on this device cover the bill total. */
  function billSettled(id, total) {
    if (!(total > 0)) return false;
    let paid = 0;
    data.BillPayments.forEach(p => {
      if (p.bill_id !== id || isDeleted(p) || p.status === 'Void') return;
      paid += Number(p.amount) || 0;
    });
    return paid + 0.001 >= total;
  }

  function hasPaidOp(id) {
    return outbox.some(op => op.t === 'Bills' && op.id === id && op.data && op.data.status === 'Paid');
  }

  /**
   * Applies authoritative rows from the server ({ Table: [rows] }) in one
   * write, keeping any still-unsent local edits on top.
   */
  async function applyServerTables(tables) {
    const writes = [];
    const repair = [];
    const incomingPaid = new Set();
    (tables && tables.Bills || []).forEach(srv => { if (srv.status === 'Paid') incomingPaid.add(srv.id); });
    Object.entries(tables || {}).forEach(([t, rows]) => {
      if (!data[t] || !rows || !rows.length) return;
      rows.forEach(srv => {
        const local = data[t].get(srv.id);
        const patch = pendingPatch(t, srv.id);
        let row = { ...srv, ...(patch || {}), _srv: srv.updated_at, _pending: !!patch };
        if (trialBuried(t, srv.id)) row.is_deleted = true;
        if (t === 'Bills' && row.status === 'Paid') paidRepairs.delete(srv.id);
        if (t === 'MenuItems' && local && local.diet && !row.diet) row.diet = local.diet;
        const total = Math.max(Number(row.total) || 0, Number(local && local.total) || 0);
        // A slow save can echo the earlier Open row after the till has taken
        // the money. Keep it paid here, or the next ticket leaves it stuck Open.
        if (!row.is_deleted && t === 'Bills' && row.status !== 'Paid' && row.status !== 'Void' && billSettled(srv.id, total)) {
          row = { ...row, status: 'Paid', total, closed_at: row.closed_at || new Date().toISOString(), _pending: true };
          if (!incomingPaid.has(srv.id) && !hasPaidOp(srv.id) && (paidRepairs.get(srv.id) || 0) < 1) repair.push(row);
        }
        data[t].set(srv.id, row);
        writes.push([t, row]);
      });
      emit(t);
    });
    await DB.putRows(writes);
    if (repair.length) {
      repair.forEach(row => paidRepairs.set(row.id, (paidRepairs.get(row.id) || 0) + 1));
      await saveMany(repair.map(row => ['Bills', { id: row.id, status: 'Paid', closed_at: row.closed_at }]));
    }
  }

  async function discard(t, id) {
    data[t].delete(id);
    await DB.deleteRow(t, id);
    emit(t);
  }

  function settings() {
    const out = {};
    list('Settings').forEach(r => { out[r.key] = r.value; });
    return out;
  }

  async function reset() {
    TABLES.forEach(t => data[t].clear());
    outbox = [];
    await DB.clearAll();
    TABLES.forEach(emit);
  }

  return {
    TABLES, load, list, get, save, saveMany, remove, bury, settings, reset,
    takeOutbox, releaseOutbox, finishOps, applyServerTables, discard,
    pendingCount: () => outbox.length,
    hasPending: () => outbox.length > 0,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
})();
