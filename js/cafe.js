/**
 * Café rules shared by the till and the other screens.
 * Prices on the menu already include GST. A bill keeps the tax rate it was
 * priced with, so changing Settings later does not rewrite old bills.
 *
 * The starter menu matches the rows Apps Script seeds. Keep the two lists together.
 */
const Cafe = (() => {
  const SERVICES = ['Dine-in', 'Takeaway'];
  const PAY_MODES = ['Cash', 'UPI', 'Card'];
  const EXPENSE_CATEGORIES = ['Purchase', 'Rent', 'Salaries', 'Utilities', 'Maintenance', 'Miscellaneous'];

  const MENU_VERSION = 'tiffin-1';
  const SEED_CATEGORIES = [
    ['cat-idly', 'Idly & Vada', 1],
    ['cat-dosa', 'Dosa', 2],
    ['cat-benne', 'Benne Dosa', 3],
    ['cat-bread', 'Chapati & Parota', 4],
    ['cat-egg', 'Egg', 5],
    ['cat-curry', 'Curry & Fry', 6],
    ['cat-sweets', 'Sweets', 7],
    ['cat-drinks', 'Tea & Coffee', 8],
    ['cat-bakery', 'Bakery', 9]
  ];
  /** id, category, name, price, sort, diet. diet is veg, egg, or nonveg. */
  const SEED_ITEMS = [
    ['item-thattai-idly', 'cat-idly', 'Thattai Idly (1)', 59, 1, 'veg'],
    ['item-rice-idly', 'cat-idly', 'Rice Idly (3)', 39, 2, 'veg'],
    ['item-sambar-mini-idly', 'cat-idly', 'Sambar Mini Idly (8)', 39, 3, 'veg'],
    ['item-ghee-podi-mini-idly', 'cat-idly', 'Ghee Podi Mini Idly (8)', 49, 4, 'veg'],
    ['item-ghee-rice-pongal', 'cat-idly', 'Ghee Rice Pongal', 39, 5, 'veg'],
    ['item-ghee-podi-pongal', 'cat-idly', 'Ghee Podi Pongal', 49, 6, 'veg'],
    ['item-medhu-vada', 'cat-idly', 'Medhu Vada (Big)', 15, 7, 'veg'],
    ['item-thatte-vada', 'cat-idly', 'Thatte Vada (2)', 25, 8, 'veg'],
    ['item-thatte-vada-single', 'cat-idly', 'Thatte Vada (Single)', 15, 9, 'veg'],
    ['item-sambar-vada', 'cat-idly', 'Sambar Vada', 25, 10, 'veg'],
    ['item-plain-dosa', 'cat-dosa', 'Plain Dosa', 20, 1, 'veg'],
    ['item-masala-dosa', 'cat-dosa', 'Masala Dosa', 39, 2, 'veg'],
    ['item-rava-dosa', 'cat-dosa', 'Rava Dosa', 49, 3, 'veg'],
    ['item-onion-rava-dosa', 'cat-dosa', 'Onion Rava Dosa', 45, 4, 'veg'],
    ['item-ghee-nellore-dosa', 'cat-dosa', 'Ghee Nellore Karam Dosa', 35, 5, 'veg'],
    ['item-nellore-dosa', 'cat-dosa', 'Nellore Karam Dosa', 39, 6, 'veg'],
    ['item-ragi-dosa', 'cat-dosa', 'Ragi Dosa', 25, 7, 'veg'],
    ['item-set-dosa', 'cat-dosa', 'Set Dosa', 25, 8, 'veg'],
    ['item-uthappam', 'cat-dosa', 'Uthappam', 39, 9, 'veg'],
    ['item-onion-uthappam', 'cat-dosa', 'Onion Uthappam', 35, 10, 'veg'],
    ['item-pesarattu', 'cat-dosa', 'Pesarattu', 49, 11, 'veg'],
    ['item-ghee-pesarattu', 'cat-dosa', 'Ghee Pesarattu', 59, 12, 'veg'],
    ['item-masala-pesarattu', 'cat-dosa', 'Masala Pesarattu', 69, 13, 'veg'],
    ['item-egg-dosa', 'cat-dosa', 'Egg Dosa', 39, 14, 'egg'],
    ['item-double-egg-dosa', 'cat-dosa', 'Double Egg Dosa', 49, 15, 'egg'],
    ['item-mutton-keema-dosa', 'cat-dosa', 'Mutton Keema Dosa', 129, 16, 'nonveg'],
    ['item-chicken-keema-dosa', 'cat-dosa', 'Chicken Keema Dosa', 129, 17, 'nonveg'],
    ['item-benne-dosa', 'cat-benne', 'Benne Dosa', 49, 1, 'veg'],
    ['item-masala-benne', 'cat-benne', 'Masala Benne Dosa', 65, 2, 'veg'],
    ['item-ghee-karam-benne', 'cat-benne', 'Ghee Karam Benne Dosa', 89, 3, 'veg'],
    ['item-ghee-podi-benne', 'cat-benne', 'Ghee Podi Benne Dosa', 79, 4, 'veg'],
    ['item-butter-benne', 'cat-benne', 'Butter Benne Dosa', 55, 5, 'veg'],
    ['item-ghee-benne', 'cat-benne', 'Ghee Benne Dosa', 59, 6, 'veg'],
    ['item-chapati', 'cat-bread', 'Chapati (2)', 25, 1, 'veg'],
    ['item-egg-chapati', 'cat-bread', 'Egg Chapati', 49, 2, 'egg'],
    ['item-double-egg-chapati', 'cat-bread', 'Double Egg Chapati', 59, 3, 'egg'],
    ['item-parota', 'cat-bread', 'Parota (2)', 39, 4, 'veg'],
    ['item-joint-parota', 'cat-bread', 'Joint Parotta', 89, 5, 'veg'],
    ['item-bun-parota', 'cat-bread', 'Bun Parota', 39, 6, 'veg'],
    ['item-poori', 'cat-bread', 'Poori (Small, 5)', 69, 7, 'veg'],
    ['item-chicken-parota', 'cat-bread', 'Chicken Parotta', 79, 8, 'nonveg'],
    ['item-omlet', 'cat-egg', 'Omlet', 20, 1, 'egg'],
    ['item-half-boil', 'cat-egg', 'Half Boil', 25, 2, 'egg'],
    ['item-only-white', 'cat-egg', 'Only White', 39, 3, 'egg'],
    ['item-double-omlet', 'cat-egg', 'Double Egg Omlet', 49, 4, 'egg'],
    ['item-egg-masala', 'cat-egg', 'Egg Masala (2)', 59, 5, 'egg'],
    ['item-chicken-curry', 'cat-curry', 'Chicken Curry', 89, 1, 'nonveg'],
    ['item-chilli-chicken', 'cat-curry', 'Chilli Chicken with Chicken Curry', 129, 2, 'nonveg'],
    ['item-natu-kodi', 'cat-curry', 'Natu Kodi Pulusu', 119, 3, 'nonveg'],
    ['item-fish-fry', 'cat-curry', 'Fish Fry', 49, 4, 'nonveg'],
    ['item-liver-fry', 'cat-curry', 'Liver Fry (1 kg)', 159, 5, 'nonveg'],
    ['item-mutton-roast', 'cat-curry', 'Mutton Roast (4)', 89, 6, 'nonveg'],
    ['item-rice-kheer', 'cat-sweets', 'Rice Kheer (100 g)', 49, 1, 'veg'],
    ['item-gulab-jamun', 'cat-sweets', 'Gulab Jamun with Rabdi', 79, 2, 'veg'],
    ['item-choco-jamun', 'cat-sweets', 'Choco Jamun with Ice Cream', 69, 3, 'veg'],
    ['item-kesari', 'cat-sweets', 'Kesari Bath (120 g)', 59, 4, 'veg'],
    ['item-tea', 'cat-drinks', 'Tea', 25, 1, 'veg'],
    ['item-allam-tea', 'cat-drinks', 'Allam Tea', 39, 2, 'veg'],
    ['item-milk', 'cat-drinks', 'Milk', 15, 3, 'veg'],
    ['item-badam-palu', 'cat-drinks', 'Badam Palu', 25, 4, 'veg'],
    ['item-filter-coffee', 'cat-drinks', 'Filter Coffee', 25, 5, 'veg'],
    ['item-maska-bun', 'cat-bakery', 'Maska Bun', 35, 1, 'veg']
  ];
  const OLD_ITEM_IDS = ['item-espresso', 'item-americano', 'item-cappuccino', 'item-latte', 'item-filter', 'item-masala', 'item-ginger', 'item-greentea', 'item-coldcoffee', 'item-lemon', 'item-lime', 'item-puff', 'item-bun', 'item-fries', 'item-sandwich'];
  const OLD_CAT_IDS = ['cat-coffee', 'cat-tea', 'cat-coolers', 'cat-snacks'];

  function isOn(v) {
    return v !== false && v !== 'FALSE' && v !== 'false' && v !== 0 && v !== '0';
  }

  /** On unless Settings has turned it off. Prices already include this percent. */
  function gstOn() {
    return flagOn('gst_enabled', true);
  }

  function taxPercent() {
    if (!gstOn()) return 0;
    const n = Number(Store.settings().tax_percent);
    return Number.isFinite(n) && n >= 0 ? n : 5;
  }

  const SESSIONS = [
    { id: 'morning', label: 'Morning', range: '12:00 am – 12:00 pm' },
    { id: 'evening', label: 'Evening', range: '12:00 pm – 12:00 am' }
  ];

  /** Local time. Morning is midnight up to noon, evening is noon up to midnight. */
  function sessionOf(when) {
    let d;
    if (when instanceof Date) d = when;
    else if (when && String(when).length <= 10) {
      const [y, m, day] = String(when).slice(0, 10).split('-').map(Number);
      d = new Date(y, (m || 1) - 1, day || 1);
    } else d = new Date(when || Date.now());
    if (isNaN(d.getTime())) d = new Date();
    const meta = d.getHours() < 12 ? SESSIONS[0] : SESSIONS[1];
    return { date: U.today(d), id: meta.id, label: meta.label, range: meta.range };
  }

  function currentSession() {
    return sessionOf(new Date());
  }

  function tokenLabel(bill) {
    const n = Number(bill && bill.token_no);
    return n > 0 ? String(Math.round(n)) : '';
  }

  function deviceCode() {
    const raw = String(localStorage.getItem('benne_device_code') || 'C1').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    return raw || 'C1';
  }

  function setDeviceCode(code) {
    const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (!clean) throw new Error('Counter code needs a letter or number');
    localStorage.setItem('benne_device_code', clean);
    return clean;
  }

  /** Per-counter sequence so a receipt can be printed before the Sheet answers. */
  function nextBillNo() {
    const code = deviceCode();
    const re = new RegExp('^' + code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '-(\\d+)$');
    let max = Number(localStorage.getItem('benne_seq_' + code) || 0);
    Store.list('Bills', { includeDeleted: true }).forEach(b => {
      if (b.is_deleted === true || b.is_deleted === 'TRUE') return;
      const m = String(b.bill_no || '').match(re);
      if (m) max = Math.max(max, Number(m[1]));
    });
    const n = max + 1;
    localStorage.setItem('benne_seq_' + code, String(n));
    return code + '-' + String(n).padStart(4, '0');
  }

  /** Calling number for this counter. Starts at 1 again each morning and each evening. */
  function nextToken(openedAt) {
    const session = sessionOf(openedAt);
    const key = 'benne_tok_' + deviceCode() + '_' + session.date + '_' + session.id;
    let max = Number(localStorage.getItem(key) || 0);
    Store.list('Bills', { includeDeleted: true }).forEach(b => {
      const s = sessionOf(b.opened_at || b.bill_date);
      if (s.date !== session.date || s.id !== session.id) return;
      max = Math.max(max, Number(b.token_no) || 0);
    });
    const n = max + 1;
    localStorage.setItem(key, String(n));
    return n;
  }

  function categories() {
    return Store.list('MenuCategories')
      .filter(c => isOn(c.active))
      .sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0) || String(a.name).localeCompare(String(b.name)));
  }

  function menuItems() {
    const catOrder = new Map(categories().map((c, i) => [c.id, i]));
    return Store.list('MenuItems').sort((a, b) =>
      (catOrder.get(a.category_id) ?? 99) - (catOrder.get(b.category_id) ?? 99)
      || (Number(a.sort) || 0) - (Number(b.sort) || 0)
      || String(a.name).localeCompare(String(b.name)));
  }

  function itemsFor(billId) {
    return Store.list('BillItems')
      .filter(i => i.bill_id === billId)
      .sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0) || String(a.created_at || '').localeCompare(String(b.created_at || '')));
  }

  function paymentsFor(billId, { includeVoid = false } = {}) {
    return Store.list('BillPayments')
      .filter(p => p.bill_id === billId && (includeVoid || p.status !== 'Void'))
      .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  }

  function paidSum(billId) {
    return U.round2(paymentsFor(billId).reduce((s, p) => s + (Number(p.amount) || 0), 0));
  }

  function priceOf(lines, discount) {
    const gross = U.round2(lines.reduce((s, l) => s + U.round2((Number(l.qty) || 0) * (Number(l.rate) || 0)), 0));
    let disc = U.round2(discount);
    if (disc < 0) disc = 0;
    if (disc > gross) disc = gross;
    const total = U.round2(gross - disc);
    const pct = taxPercent();
    const tax = pct > 0 ? U.round2(total * pct / (100 + pct)) : 0;
    return { gross, discount: disc, subtotal: U.round2(total - tax), tax, tax_percent: pct, total };
  }

  function discountPct(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(100, n);
  }

  /** Group discount is one percent of the whole bill. Category discount is a percent of each line in that category. */
  function autoDiscount(lines, settings) {
    const s = settings || Store.settings();
    const type = s.discount_type;
    if (type === 'group') {
      const gross = U.round2(lines.reduce((sum, l) => sum + U.round2((Number(l.qty) || 0) * (Number(l.rate) || 0)), 0));
      return U.round2(gross * discountPct(s.discount_group_pct) / 100);
    }
    if (type !== 'category') return 0;
    let disc = 0;
    lines.forEach(line => {
      const item = line.menu_item_id ? Store.get('MenuItems', line.menu_item_id) : null;
      const pct = item && item.category_id ? discountPct(s['discount_cat_' + item.category_id]) : 0;
      const amount = U.round2((Number(line.qty) || 0) * (Number(line.rate) || 0));
      disc += U.round2(amount * pct / 100);
    });
    return U.round2(disc);
  }

  function extraDiscount(bill, lines, settings) {
    const rows = lines || (bill ? itemsFor(bill.id) : []);
    return U.round2(Math.max(0, (Number(bill && bill.discount) || 0) - autoDiscount(rows, settings)));
  }

  function priceBill(lines, extra, settings) {
    return priceOf(lines, U.round2(autoDiscount(lines, settings) + Math.max(0, Number(extra) || 0)));
  }

  function totalsOp(bill, lines, extra) {
    const t = priceBill(lines, extra != null ? extra : extraDiscount(bill, lines));
    return ['Bills', {
      id: bill.id,
      discount: t.discount,
      subtotal: t.subtotal,
      tax: t.tax,
      tax_percent: t.tax_percent,
      total: t.total
    }];
  }

  function current() {
    const id = sessionStorage.getItem('benne_bill');
    if (!id) return null;
    const bill = Store.get('Bills', id);
    if (!bill || bill.is_deleted || bill.status !== 'Open') {
      sessionStorage.removeItem('benne_bill');
      return null;
    }
    return bill;
  }

  function isCovered(bill) {
    if (!bill || bill.is_deleted || bill.status === 'Void' || bill.status === 'Paid') return false;
    const total = Number(bill.total) || 0;
    return total > 0 && paidSum(bill.id) + 0.001 >= total;
  }

  let closing = false;

  /** Open bills the till has already been paid for are closed, without waiting on the sheet. */
  async function closeCoveredBills() {
    if (closing) return;
    const ops = Store.list('Bills')
      .filter(isCovered)
      .map(bill => ['Bills', { id: bill.id, status: 'Paid', closed_at: bill.closed_at || U.nowIso() }]);
    if (!ops.length) return;
    closing = true;
    try {
      ops.forEach(([, patch]) => {
        if (sessionStorage.getItem('benne_bill') === patch.id) sessionStorage.removeItem('benne_bill');
      });
      await Store.saveMany(ops);
    } finally {
      closing = false;
    }
  }

  function resume(id) {
    const bill = Store.get('Bills', id);
    if (!bill || bill.is_deleted || bill.status !== 'Open') throw new Error('That bill is not open');
    if (isCovered(bill)) {
      closeCoveredBills();
      return;
    }
    sessionStorage.setItem('benne_bill', id);
  }

  function due(bill) {
    if (!bill) return 0;
    return Math.max(0, U.round2((Number(bill.total) || 0) - paidSum(bill.id)));
  }

  async function addItem(menuItemId) {
    const item = Store.get('MenuItems', menuItemId);
    if (!item || item.is_deleted) throw new Error('That item is not on the menu');
    if (!isOn(item.available)) throw new Error(item.name + ' is marked unavailable');
    const rate = U.round2(item.price);
    let bill = current();
    if (bill && isCovered(bill)) {
      await closeCoveredBills();
      bill = current();
    }
    if (!bill) {
      const id = U.uuid();
      const t = priceBill([{ qty: 1, rate, menu_item_id: item.id }], 0);
      const opened = U.nowIso();
      // Set before the save notifies the screen, or the first item paints an empty ticket.
      sessionStorage.setItem('benne_bill', id);
      sessionStorage.removeItem('benne_last_paid');
      try {
        await Store.saveMany([
          ['Bills', {
            id,
            bill_no: nextBillNo(),
            token_no: nextToken(opened),
            bill_date: U.today(),
            opened_at: opened,
            closed_at: '',
            service: 'Dine-in',
            table_no: '',
            customer_name: '',
            customer_phone: '',
            status: 'Open',
            void_reason: '',
            notes: '',
            discount: t.discount,
            subtotal: t.subtotal,
            tax: t.tax,
            tax_percent: t.tax_percent,
            total: t.total
          }],
          ['BillItems', {
            id: U.uuid(),
            bill_id: id,
            menu_item_id: item.id,
            item_name: item.name,
            qty: 1,
            rate,
            amount: rate,
            note: '',
            sort: 1
          }]
        ]);
      } catch (err) {
        if (sessionStorage.getItem('benne_bill') === id) sessionStorage.removeItem('benne_bill');
        throw err;
      }
      return id;
    }
    const lines = itemsFor(bill.id);
    const extra = extraDiscount(bill, lines);
    const existing = lines.find(l => l.menu_item_id === item.id && !String(l.note || '').trim());
    const ops = [];
    let nextLines;
    if (existing) {
      const qty = U.round2(Number(existing.qty) + 1);
      const amount = U.round2(qty * Number(existing.rate));
      nextLines = lines.map(l => l.id === existing.id ? { ...l, qty, amount } : l);
      ops.push(['BillItems', { id: existing.id, qty, amount }]);
    } else {
      const sort = lines.reduce((m, l) => Math.max(m, Number(l.sort) || 0), 0) + 1;
      nextLines = lines.concat([{ qty: 1, rate, menu_item_id: item.id }]);
      ops.push(['BillItems', {
        id: U.uuid(),
        bill_id: bill.id,
        menu_item_id: item.id,
        item_name: item.name,
        qty: 1,
        rate,
        amount: rate,
        note: '',
        sort
      }]);
    }
    ops.push(totalsOp(bill, nextLines, extra));
    await Store.saveMany(ops);
    return bill.id;
  }

  async function setQty(lineId, qty) {
    const line = Store.get('BillItems', lineId);
    if (!line) return;
    const bill = Store.get('Bills', line.bill_id);
    if (!bill || bill.status !== 'Open') throw new Error('This bill is closed');
    qty = Math.max(0, U.round2(qty));
    const before = itemsFor(bill.id);
    const extra = extraDiscount(bill, before);
    const lines = before
      .filter(l => l.id !== lineId || qty > 0)
      .map(l => l.id === lineId ? { ...l, qty, amount: U.round2(qty * Number(l.rate)) } : l);
    const ops = [qty > 0
      ? ['BillItems', { id: lineId, qty, amount: U.round2(qty * Number(line.rate)) }]
      : ['BillItems', { id: lineId, is_deleted: true }]];
    ops.push(totalsOp(bill, lines, extra));
    await Store.saveMany(ops);
  }

  async function setNote(lineId, note) {
    const line = Store.get('BillItems', lineId);
    if (!line) return;
    const bill = Store.get('Bills', line.bill_id);
    if (!bill || bill.status !== 'Open') throw new Error('This bill is closed');
    await Store.save('BillItems', { id: lineId, note: String(note || '').trim() });
  }

  async function updateBill(bill, patch) {
    if (!bill || bill.status !== 'Open') return;
    const phone = patch.customer_phone != null ? String(patch.customer_phone).trim() : String(bill.customer_phone || '');
    if (phone && !U.isPhone(phone)) throw new Error('Phone must be 10 digits');
    const next = {
      service: patch.service || bill.service || 'Dine-in',
      table_no: patch.table_no != null ? String(patch.table_no).trim() : String(bill.table_no || ''),
      customer_name: patch.customer_name != null ? String(patch.customer_name).trim() : String(bill.customer_name || ''),
      customer_phone: phone,
      notes: patch.notes != null ? String(patch.notes).trim() : String(bill.notes || ''),
      discount: patch.discount != null ? patch.discount : null
    };
    const lines = itemsFor(bill.id);
    const extra = next.discount != null ? Math.max(0, U.round2(next.discount)) : extraDiscount(bill, lines);
    const t = priceBill(lines, extra);
    await Store.save('Bills', { id: bill.id, ...next, discount: t.discount, subtotal: t.subtotal, tax: t.tax, tax_percent: t.tax_percent, total: t.total });
  }

  async function discard(bill) {
    if (!bill || bill.status !== 'Open') throw new Error('This bill is closed');
    if (paidSum(bill.id) > 0) throw new Error('This bill has a payment. Void that payment, or finish the bill.');
    const ops = itemsFor(bill.id).map(l => ['BillItems', { id: l.id, is_deleted: true }]);
    ops.push(['Bills', { id: bill.id, is_deleted: true }]);
    await Store.saveMany(ops);
    if (sessionStorage.getItem('benne_bill') === bill.id) sessionStorage.removeItem('benne_bill');
  }

  /**
   * Records a payment. Cash may be tendered above the balance; the stored
   * amount is only what was due, and `change` is the rest.
   * Closes the bill when the balance reaches zero.
   */
  async function takePayment(bill, mode, tendered) {
    if (!bill || bill.status !== 'Open') throw new Error('This bill is closed');
    if (!PAY_MODES.includes(mode)) throw new Error('Choose Cash, UPI or Card');
    const owing = due(bill);
    if (!(Number(bill.total) > 0) || !(owing > 0)) throw new Error('Nothing to pay yet');
    let entered = U.round2(tendered);
    if (!(entered > 0)) entered = owing;
    const amount = U.round2(Math.min(owing, entered));
    if (!(amount > 0)) throw new Error('Enter an amount');
    const ops = [['BillPayments', {
      bill_id: bill.id, mode, amount, ref: '', status: '', paid_at: U.nowIso()
    }]];
    const covered = U.round2(paidSum(bill.id) + amount) >= U.round2(Number(bill.total)) - 0.001;
    if (covered) {
      ops.push(['Bills', { id: bill.id, status: 'Paid', closed_at: U.nowIso() }]);
      // Set before the save notifies the screen, or the paid banner is painted too early.
      sessionStorage.removeItem('benne_bill');
      sessionStorage.setItem('benne_last_paid', bill.id);
    }
    await Store.saveMany(ops);
    return { covered, amount, change: mode === 'Cash' ? Math.max(0, U.round2(entered - amount)) : 0 };
  }

  async function voidPayment(payment) {
    const bill = Store.get('Bills', payment.bill_id);
    if (!bill || bill.status !== 'Open') throw new Error('This bill is already closed. Void the bill instead.');
    await Store.save('BillPayments', { id: payment.id, status: 'Void' });
  }

  async function voidBill(bill, reason) {
    const why = String(reason || '').trim();
    if (!why) throw new Error('Give a reason for voiding');
    if (!bill || bill.status === 'Void') throw new Error('This bill is already void');
    await Store.save('Bills', { id: bill.id, status: 'Void', void_reason: why });
    if (sessionStorage.getItem('benne_bill') === bill.id) sessionStorage.removeItem('benne_bill');
  }

  function dayBills(date, status = 'Paid') {
    return Store.list('Bills').filter(b => b.bill_date === date && b.status === status);
  }

  function dayFigures(date) {
    const bills = dayBills(date, 'Paid');
    const ids = new Set(bills.map(b => b.id));
    const pays = Store.list('BillPayments').filter(p => ids.has(p.bill_id) && p.status !== 'Void');
    const sumMode = mode => U.round2(pays.filter(p => p.mode === mode).reduce((s, p) => s + (Number(p.amount) || 0), 0));
    const expenses = U.round2(Store.list('Expenses').filter(e => e.date === date).reduce((s, e) => s + (Number(e.amount) || 0), 0));
    return {
      count: bills.length,
      sales: U.round2(bills.reduce((s, b) => s + (Number(b.total) || 0), 0)),
      cash: sumMode('Cash'),
      upi: sumMode('UPI'),
      card: sumMode('Card'),
      expenses
    };
  }

  /** Paid bills opened in that half-day, with one row per item and price. */
  function sessionReport(date, sessionId) {
    const meta = SESSIONS.find(s => s.id === sessionId) || SESSIONS[0];
    const bills = Store.list('Bills').filter(b => {
      if (b.status !== 'Paid') return false;
      const s = sessionOf(b.opened_at || b.bill_date);
      return s.date === date && s.id === meta.id;
    });
    const map = new Map();
    let discount = 0;
    let taken = 0;
    bills.forEach(b => {
      discount += Number(b.discount) || 0;
      taken += Number(b.total) || 0;
      itemsFor(b.id).forEach(l => {
        const rate = U.round2(l.rate);
        const key = String(l.item_name) + '\0' + rate;
        const row = map.get(key) || { name: l.item_name, rate, qty: 0, amount: 0 };
        row.qty = U.round2(row.qty + (Number(l.qty) || 0));
        row.amount = U.round2(row.amount + (Number(l.amount) || 0));
        map.set(key, row);
      });
    });
    const lines = [...map.values()].sort((a, b) => String(a.name).localeCompare(String(b.name)) || a.rate - b.rate);
    return {
      date,
      id: meta.id,
      label: meta.label,
      range: meta.range,
      count: bills.length,
      lines,
      gross: U.round2(lines.reduce((s, l) => s + l.amount, 0)),
      discount: U.round2(discount),
      taken: U.round2(taken)
    };
  }

  /** Open bills pick up a new discount percent. A paid bill keeps the discount it closed with. */
  async function repriceDiscounts(prev) {
    const ops = Store.list('Bills').filter(bill => bill.status === 'Open').map(bill => {
      const lines = itemsFor(bill.id);
      const extra = extraDiscount(bill, lines, prev);
      const t = priceBill(lines, extra);
      return ['Bills', {
        id: bill.id,
        discount: t.discount,
        subtotal: t.subtotal,
        tax: t.tax,
        tax_percent: t.tax_percent,
        total: t.total
      }];
    });
    if (ops.length) await Store.saveMany(ops);
  }

  /** The open bill picks up a GST change before the next item is added. */
  async function repriceOpen() {
    const bill = current();
    if (!bill) return;
    const t = priceOf(itemsFor(bill.id), bill.discount);
    await Store.save('Bills', {
      id: bill.id,
      discount: t.discount,
      subtotal: t.subtotal,
      tax: t.tax,
      tax_percent: t.tax_percent,
      total: t.total
    });
  }

  function gone(row) {
    return !row || row.is_deleted === true || row.is_deleted === 'TRUE';
  }

  /** The square mark used on Indian menus: green veg, yellow egg, red non-veg. */
  function dietMark(diet) {
    const kind = diet === 'nonveg' || diet === 'egg' ? diet : 'veg';
    const label = kind === 'nonveg' ? 'Non-veg' : kind === 'egg' ? 'Egg' : 'Veg';
    return `<span class="diet-mark diet-${kind}" title="${label}" aria-label="${label}"></span>`;
  }

  /**
   * The first open of the trial cleanup hid every bill and could mark them
   * removed on the Sheet. Drop that hide-list. A full download then shows
   * whatever the Sheet still has.
   */
  function prepareSync() {
    const buried = !!localStorage.getItem('benne_trial_ids');
    localStorage.removeItem('benne_trial_ids');
    return buried || localStorage.getItem('benne_resynced_v34') !== '1';
  }

  function markResynced() {
    localStorage.setItem('benne_resynced_v34', '1');
  }

  async function clearTrialBills() {}

  async function ensureSetup() {
    if (Store.settings().menu_version !== MENU_VERSION) {
      const ops = [];
      OLD_ITEM_IDS.forEach(id => {
        if (!gone(Store.get('MenuItems', id))) ops.push(['MenuItems', { id, is_deleted: true }]);
      });
      OLD_CAT_IDS.forEach(id => {
        if (gone(Store.get('MenuCategories', id))) return;
        const kept = Store.list('MenuItems').some(i => i.category_id === id && !OLD_ITEM_IDS.includes(i.id));
        if (!kept) ops.push(['MenuCategories', { id, is_deleted: true }]);
      });
      if (gone(Store.get('MenuItems', 'item-plain-dosa'))) {
        SEED_CATEGORIES.forEach(([id, name, sort]) => ops.push(['MenuCategories', { id, name, sort, active: true }]));
        SEED_ITEMS.forEach(([id, category_id, name, price, sort, diet]) => {
          ops.push(['MenuItems', { id, category_id, name, price, sort, diet, available: true }]);
        });
      } else {
        SEED_ITEMS.forEach(([id, , , , , diet]) => {
          const row = Store.get('MenuItems', id);
          if (gone(row) || row.diet) return;
          ops.push(['MenuItems', { id, diet }]);
        });
      }
      ops.push(['Settings', { id: 'menu_version', key: 'menu_version', value: MENU_VERSION }]);
      await Store.saveMany(ops);
    }
    const have = Store.settings();
    const defaults = {
      company_name: 'Benne Dot',
      tax_percent: '5',
      tax_inclusive: 'TRUE',
      receipt_footer: 'Thank you. Visit again.',
      print_customer: 'TRUE',
      print_counter: 'FALSE',
      gst_enabled: 'TRUE'
    };
    const missing = Object.entries(defaults).filter(([key]) => !(key in have));
    if (missing.length) {
      await Store.saveMany(missing.map(([key, value]) => ['Settings', { id: key, key, value }]));
    }
  }

  function qtyLabel(n) {
    const v = U.round2(n);
    return Number.isInteger(v) ? String(v) : v.toFixed(2);
  }

  /** Missing keys keep the default: customer bill on, counter slip off. */
  function flagOn(key, fallback) {
    const v = Store.settings()[key];
    if (v == null || v === '') return fallback;
    const s = String(v).trim().toLowerCase();
    if (s === 'true' || s === '1' || s === 'yes') return true;
    if (s === 'false' || s === '0' || s === 'no') return false;
    return fallback;
  }

  function receiptPrefs() {
    return {
      customer: flagOn('print_customer', true),
      counter: flagOn('print_counter', false)
    };
  }

  function billHead(bill) {
    const lines = ['Bill ' + (bill.bill_no || '')];
    const when = U.fmtDateTime(bill.closed_at || bill.opened_at);
    if (when) lines.push(when);
    if (bill.service) lines.push(bill.service);
    if (bill.table_no) lines.push('Table ' + bill.table_no);
    if (bill.customer_name) lines.push(bill.customer_name);
    return lines;
  }

  function tokenBlock(bill) {
    const n = tokenLabel(bill);
    return n ? `<div class="token">TOKEN ${U.esc(n)}</div>` : '';
  }

  /** 58 mm roll. The head prints about 48 mm of that. Height, when given, is the bill. */
  function receiptCss(pageSize, heightMm) {
    const fitted = heightMm ? `html, body { height: ${heightMm}mm; max-height: ${heightMm}mm; overflow: hidden; }` : '';
    return `
    @page { size: ${pageSize}; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    ${fitted}
    body { font-family: "Segoe UI", sans-serif; color: #000; width: 48mm; margin: 0 auto; }
    .slip { padding: 2mm 0 3mm; }
    .slip.break { margin-top: 8mm; padding-top: 3mm; border-top: 1px dashed #000; }
    h1 { font-size: 16px; font-weight: 800; letter-spacing: 0.06em; text-align: center; margin: 0 0 2px; }
    .kicker { text-align: center; font-size: 14px; font-weight: 800; letter-spacing: 0.14em; margin: 0 0 2px; }
    .center { text-align: center; } .muted { font-size: 10px; }
    .addr { text-align: center; font-weight: 800; font-size: 12px; white-space: pre-wrap; }
    .rule { border-top: 1px dashed #000; margin: 4px 0; }
    .row, .line { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; font-size: 11px; }
    .line b { font-weight: 600; } .grow { flex: 1; min-width: 0; }
    .ticket { display: flex; align-items: baseline; gap: 4px; font-size: 12px; }
    .qty { min-width: 2.2em; font-size: 13px; font-weight: 700; } .note { font-size: 10px; }
    .num { white-space: nowrap; text-align: right; min-width: 1.6em; }
    .amt { min-width: 4.2em; text-align: right; white-space: nowrap; }
    .right { text-align: right; }
    .total { font-size: 13px; font-weight: 700; }
    .token { text-align: center; font-size: 26px; font-weight: 800; letter-spacing: 0.04em; margin: 2px 0 4px; }
    .foot { text-align: center; margin-top: 6px; font-size: 10px; }
    .credit { margin-top: 4px; font-size: 9px; }
  `;
  }

  function customerSlip(bill, s, lines, pays) {
    const name = s.company_name || APP_CONFIG.companyName;
    const taxLine = Number(bill.tax) > 0
      ? `<div class="right">Includes GST ${U.esc(bill.tax_percent)}% ${U.esc(U.money(bill.tax))}</div>`
      : '';
    const discount = Number(bill.discount) > 0
      ? `<div class="right">Discount - ${U.esc(U.money(bill.discount))}</div>`
      : '';
    return `
      <h1>${U.esc(String(name).toUpperCase())}</h1>
      ${s.address ? `<div class="addr">${U.esc(s.address)}</div>` : ''}
      ${s.phone ? `<div class="center muted">${U.esc(s.phone)}</div>` : ''}
      ${s.gstin ? `<div class="center muted">GSTIN ${U.esc(s.gstin)}</div>` : ''}
      <div class="rule"></div>
      ${tokenBlock(bill)}
      ${billHead(bill).map(line => `<div>${U.esc(line)}</div>`).join('')}
      <div class="rule"></div>
      ${lines.map(l => `<div class="line"><span class="grow"><b>${qtyLabel(l.qty)} × ${U.esc(l.item_name)}</b>${l.note ? `<div class="note">${U.esc(l.note)}</div>` : ''}</span><span class="amt">${U.esc(U.money(l.amount))}</span></div>`).join('')}
      <div class="rule"></div>
      ${discount}
      ${taxLine}
      <div class="right total">Total ₹ ${U.esc(U.money(bill.total))}</div>
      ${pays.map(p => `<div class="right">${U.esc(p.mode)} ${U.esc(U.money(p.amount))}</div>`).join('')}
      ${bill.status === 'Void' ? `<div class="center"><b>VOID</b> — ${U.esc(bill.void_reason || '')}</div>` : ''}
      <div class="foot">${U.esc(s.receipt_footer || 'Thank you. Visit again.')}${s.upi_id ? `<div>UPI ${U.esc(s.upi_id)}</div>` : ''}<div class="credit">Developed by Vyzentrasolutions.in</div></div>`;
  }

  function counterSlip(bill, lines) {
    return `
      <div class="rule"></div>
      <div class="kicker">COUNTER</div>
      ${tokenBlock(bill)}
      ${billHead(bill).map(line => `<div>${U.esc(line)}</div>`).join('')}
      <div class="rule"></div>
      ${lines.map(l => `<div class="ticket"><span class="qty">${qtyLabel(l.qty)} ×</span><span class="grow"><b>${U.esc(l.item_name)}</b>${l.note ? `<div class="note">${U.esc(l.note)}</div>` : ''}</span></div>`).join('')}
      ${bill.status === 'Void' ? `<div class="rule"></div><div class="center"><b>VOID</b> — ${U.esc(bill.void_reason || '')}</div>` : ''}`;
  }

  /**
   * One job for the receipt printer. Customer bill first, then the counter
   * slip. On Android the bill is handed to Thermer, which drives the
   * Bluetooth printer. Elsewhere the browser print window is used.
   * Returns false when both copies are switched off.
   */
  function printBill(bill) {
    if (!bill) return false;
    const prefs = receiptPrefs();
    if (!prefs.customer && !prefs.counter) return false;
    const s = Store.settings();
    const lines = itemsFor(bill.id);
    const pays = paymentsFor(bill.id, { includeVoid: true }).filter(p => p.status !== 'Void');
    if (handsToThermer()) {
      const jobs = [];
      if (prefs.customer) jobs.push(customerTags(bill, s, lines, pays).join('\n'));
      if (prefs.counter) jobs.push(counterTags(bill, lines).join('\n'));
      if (printerApp() === 'ask' && window.UI) UI.toast('Choose the printer app');
      handToPrinter(jobs);
      return true;
    }
    const slips = [];
    if (prefs.customer) slips.push(customerSlip(bill, s, lines, pays));
    if (prefs.counter) slips.push(counterSlip(bill, lines));
    printHtml(bill.bill_no || 'Bill', slips);
    return true;
  }

  /** Same 58 mm window the bill uses. */
  function printHtml(title, slips) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${U.esc(title)}</title><style id="receipt-css">${receiptCss('58mm auto')}</style></head><body>${
      slips.map((body, i) => `<section class="slip${i ? ' break' : ''}">${body}</section>`).join('')
    }</body></html>`;
    let frame = document.getElementById('benne-print-frame');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'benne-print-frame';
      frame.setAttribute('aria-hidden', 'true');
      document.body.appendChild(frame);
    }
    frame.style.cssText = 'position:fixed;width:58mm;height:1200px;border:0;left:0;top:0;opacity:0;pointer-events:none';
    const doc = frame.contentDocument;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      try {
        const live = frame.contentDocument;
        const nodes = live.querySelectorAll('.slip');
        let px = 0;
        if (nodes.length) {
          const top = nodes[0].getBoundingClientRect().top;
          const bottom = nodes[nodes.length - 1].getBoundingClientRect().bottom;
          px = Math.ceil(bottom - top);
        }
        const mm = px > 0 ? Math.max(28, Math.ceil(px * 25.4 / 96) + 4) : 0;
        const style = live.getElementById('receipt-css');
        if (style && mm) style.textContent = receiptCss('58mm ' + mm + 'mm', mm);
      } catch (err) { /* still open the print window */ }
      frame.contentWindow.focus();
      frame.contentWindow.print();
    }, 60);
  }

  /** 58 mm roll, font A: 32 columns. Thermer reads <bold align format> at the start of a line. */
  const SLIP_COLS = 32;

  function slipText(value) {
    return String(value || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Wrap only the left text. The right text stays on the last line, at the right edge. */
  function slipWrap(text, width) {
    width = Math.max(1, width);
    const words = slipText(text).split(' ').filter(Boolean);
    const lines = [];
    let cur = '';
    words.forEach(word => {
      let rest = word;
      while (rest.length > width) {
        if (cur) { lines.push(cur); cur = ''; }
        lines.push(rest.slice(0, width));
        rest = rest.slice(width);
      }
      if (!rest) return;
      if (!cur) cur = rest;
      else if (cur.length + 1 + rest.length <= width) cur += ' ' + rest;
      else { lines.push(cur); cur = rest; }
    });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }

  function slipColumns(left, right) {
    right = slipText(right);
    if (!right) return slipWrap(left, SLIP_COLS).join('\n');
    const width = Math.max(1, SLIP_COLS - right.length - 1);
    const lines = slipWrap(left, width);
    const last = lines[lines.length - 1];
    const gap = SLIP_COLS - last.length - right.length;
    lines[lines.length - 1] = last + ' '.repeat(Math.max(1, gap)) + right;
    return lines.join('\n');
  }

  function slipTag(text, bold, align, format) {
    return String(text).split('\n').filter(line => line.trim()).map(line => `<${bold}${align}${format}>${line.replace(/[<>]/g, '')}`).join('\n');
  }

  function blankTags(n) {
    return Array.from({ length: n }, () => '<000> ').join('\n');
  }

  function customerTags(bill, s, lines, pays) {
    const out = [];
    const add = (text, bold, align, format) => {
      const clean = text == null ? '' : String(text);
      if (!slipText(clean) && !clean.includes('\n')) return;
      out.push(slipTag(clean, bold || 0, align || 0, format || 0));
    };
    const title = slipText(s.company_name || APP_CONFIG.companyName).toUpperCase();
    add(title, 1, 1, 1);
    if (s.address) add(slipText(s.address), 1, 1, 0);
    if (s.phone) add(slipText(s.phone), 0, 1, 4);
    if (s.gstin) add(slipText('GSTIN ' + s.gstin), 0, 1, 4);
    const token = tokenLabel(bill);
    if (token) add('TOKEN ' + token, 1, 1, 2);
    billHead(bill).forEach(line => add(line));
    add('-'.repeat(SLIP_COLS));
    lines.forEach(l => {
      add(slipColumns(qtyLabel(l.qty) + ' x ' + l.item_name, U.money(l.amount)));
      if (l.note) add('  ' + slipText(l.note), 0, 0, 4);
    });
    add('-'.repeat(SLIP_COLS));
    if (Number(bill.discount) > 0) add('Discount - ' + U.money(bill.discount), 0, 2);
    if (Number(bill.tax) > 0) add('Includes GST ' + bill.tax_percent + '% ' + U.money(bill.tax), 0, 2);
    add('Total Rs ' + U.money(bill.total), 1, 2);
    pays.forEach(p => add(slipText(p.mode) + ' ' + U.money(p.amount), 0, 2));
    if (bill.status === 'Void') add(slipText('VOID' + (bill.void_reason ? ' - ' + bill.void_reason : '')), 1, 1);
    add(slipText(s.receipt_footer || 'Thank you. Visit again.'), 0, 1);
    if (s.upi_id) add(slipText('UPI ' + s.upi_id), 0, 1, 4);
    add('Developed by', 0, 1, 4);
    add('Vyzentrasolutions.in', 0, 1, 4);
    return out;
  }

  function counterTags(bill, lines) {
    const out = [];
    const add = (text, bold, align, format) => {
      if (!slipText(text)) return;
      out.push(slipTag(text, bold || 0, align || 0, format || 0));
    };
    add('-'.repeat(SLIP_COLS));
    add('COUNTER', 1, 1, 1);
    const token = tokenLabel(bill);
    if (token) add('TOKEN ' + token, 1, 1, 2);
    billHead(bill).forEach(line => add(line));
    add('-'.repeat(SLIP_COLS));
    lines.forEach(l => {
      add(slipText(qtyLabel(l.qty) + ' x ' + l.item_name));
      if (l.note) add('  ' + slipText(l.note), 0, 0, 4);
    });
    if (bill.status === 'Void') add(slipText('VOID' + (bill.void_reason ? ' - ' + bill.void_reason : '')), 1, 1);
    return out;
  }

  function sessionSlip(report, s) {
    const name = s.company_name || APP_CONFIG.companyName;
    const rows = report.lines.length
      ? report.lines.map(l => `<div class="line"><span class="grow"><b>${U.esc(l.name)}</b></span><span class="num">${qtyLabel(l.qty)}</span><span class="amt">${U.esc(U.money(l.rate))}</span></div>`).join('')
      : '<div class="center muted">Nothing sold</div>';
    const discount = report.discount > 0
      ? `<div class="right">Items ${U.esc(U.money(report.gross))}</div><div class="right">Discount - ${U.esc(U.money(report.discount))}</div>`
      : '';
    return `
      <h1>${U.esc(String(name).toUpperCase())}</h1>
      <div class="kicker">SESSION</div>
      <div class="center">${U.esc(U.fmtDate(report.date))}</div>
      <div class="center">${U.esc(report.label)}</div>
      <div class="center muted">${U.esc(report.range)}</div>
      <div class="rule"></div>
      ${rows}
      <div class="rule"></div>
      ${discount}
      <div class="right total">Total ₹ ${U.esc(U.money(report.taken))}</div>
      <div class="foot">${report.count} bill${report.count === 1 ? '' : 's'}</div>`;
  }

  function sessionTags(report, s) {
    const out = [];
    const add = (text, bold, align, format) => {
      const clean = text == null ? '' : String(text);
      if (!slipText(clean) && !clean.includes('\n')) return;
      out.push(slipTag(clean, bold || 0, align || 0, format || 0));
    };
    add(slipText(s.company_name || APP_CONFIG.companyName).toUpperCase(), 1, 1, 0);
    add('SESSION', 1, 1, 0);
    add(U.fmtDate(report.date), 0, 1);
    add(report.label, 1, 1);
    add(report.range, 0, 1, 4);
    add('-'.repeat(SLIP_COLS));
    if (!report.lines.length) add('Nothing sold', 0, 1);
    report.lines.forEach(l => {
      add(slipColumns(l.name, qtyLabel(l.qty) + '  ' + U.money(l.rate)));
    });
    add('-'.repeat(SLIP_COLS));
    if (report.discount > 0) {
      add('Items ' + U.money(report.gross), 0, 2);
      add('Discount - ' + U.money(report.discount), 0, 2);
    }
    add('Total Rs ' + U.money(report.taken), 1, 2);
    add(report.count + (report.count === 1 ? ' bill' : ' bills'), 0, 1, 4);
    return out;
  }

  /** Session slip prints even when the customer bill is switched off. */
  function printSession(date, sessionId) {
    const report = sessionReport(date, sessionId);
    const s = Store.settings();
    if (handsToThermer()) {
      if (printerApp() === 'ask' && window.UI) UI.toast('Choose the printer app');
      handToPrinter(sessionTags(report, s).join('\n') + '\n' + blankTags(2));
      return true;
    }
    printHtml('Session ' + report.label, [sessionSlip(report, s)]);
    return true;
  }

  /** Phones, including Chrome with “Desktop site” on, which hides the word Android. */
  function handsToThermer() {
    if (/Android/i.test(navigator.userAgent || '')) return true;
    const shortSide = Math.min(screen.width, screen.height);
    return navigator.maxTouchPoints > 1 && window.matchMedia('(pointer: coarse)').matches && shortSide < 900;
  }

  /** thermer opens that app directly. rawbt does the same for RawBT. ask shows the share list. */
  function printerApp() {
    const v = Store.settings().printer_app;
    return v === 'rawbt' || v === 'ask' ? v : 'thermer';
  }

  function plainSlip(markup) {
    return String(markup).replace(/<[0-9]{3}>/g, '');
  }

  function clickHref(href) {
    const link = document.createElement('a');
    link.href = href;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  /**
   * One string is one slip. An array is the customer bill, then the counter
   * slip: the phone feeds a gap, waits so the first slip can be torn off,
   * then prints the second.
   */
  async function handToPrinter(markup) {
    const jobs = (Array.isArray(markup) ? markup : [markup]).filter(Boolean);
    if (!jobs.length) return;
    const app = printerApp();
    if (app === 'ask' || app === 'rawbt') {
      const text = jobs.map(plainSlip).join('\n' + '-'.repeat(SLIP_COLS) + '\n\n');
      if (app === 'ask') {
        if (navigator.share) {
          try {
            await navigator.share({ title: 'Benne Dot bill', text });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        clickHref('intent://send/#Intent;action=android.intent.action.SEND;type=text/plain;S.android.intent.extra.TEXT='
          + encodeURIComponent(text) + ';end');
        return;
      }
      clickHref('intent://base64,' + btoa(text) + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end');
      return;
    }
    try {
      for (let i = 0; i < jobs.length; i++) {
        const sent = await printBluetooth(escposFromTags(jobs[i], i < jobs.length - 1));
        if (!sent || !sent.ok) {
          if (window.UI) UI.toast('This phone cannot reach the printer', 'danger');
          return;
        }
        if (sent.warn && window.UI) UI.toast(sent.message, 'warning');
        if (i < jobs.length - 1) {
          if (window.UI) UI.toast('Tear off the customer bill', 'info');
          await new Promise(resolve => setTimeout(resolve, 2000));
        } else if (!sent.warn && window.UI) {
          UI.toast(sent.message, 'success');
        }
      }
    } catch (err) {
      if (err && err.name === 'NotFoundError') return;
      if (window.UI) UI.toast(err.message || 'Could not reach the printer', 'danger');
    }
  }

  const BT_SERVICES = [
    '000018f0-0000-1000-8000-00805f9b34fb',
    '0000ff00-0000-1000-8000-00805f9b34fb',
    '0000ffe0-0000-1000-8000-00805f9b34fb',
    '0000fee7-0000-1000-8000-00805f9b34fb',
    '0000ae30-0000-1000-8000-00805f9b34fb',
    '49535343-fe7d-4ae5-8fa9-9fafd205e455',
    'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
    '6e400001-b5a3-f393-e0a9-e50e24dcca9e'
  ];
  const BT_KEY = 'benne_bt_printers';
  const printerLinks = [null, null];
  const needPick = [false, false];
  let printChain = Promise.resolve();

  function savedPrinters() {
    try {
      const list = JSON.parse(localStorage.getItem(BT_KEY) || '[]');
      return [0, 1].map(i => (list[i] && list[i].id) ? list[i] : null);
    } catch (err) {
      return [null, null];
    }
  }

  function rememberPrinter(slot, device) {
    const list = savedPrinters();
    list[slot] = { id: device.id, name: device.name || ('Printer ' + (slot + 1)) };
    localStorage.setItem(BT_KEY, JSON.stringify(list));
    localStorage.removeItem('benne_bt_id');
  }

  function printerSlots() {
    const saved = savedPrinters();
    return [0, 1].map(slot => {
      const live = printerLinks[slot];
      const name = (live && live.device.name) || (saved[slot] && saved[slot].name) || '';
      return { slot, name };
    });
  }

  function attachLink(slot, device) {
    const prev = printerLinks[slot];
    if (prev && prev.device !== device) {
      try { prev.device.gatt.disconnect(); } catch (err) { /* already closed */ }
    }
    printerLinks[slot] = { device, writer: null };
    device.addEventListener('gattserverdisconnected', () => {
      const link = printerLinks[slot];
      if (link && link.device === device) link.writer = null;
    });
  }

  /** User tap. Slot is 0 or 1. The same printer cannot fill both slots. */
  function choosePrinter(slot) {
    if (!navigator.bluetooth || !navigator.bluetooth.requestDevice) {
      return Promise.reject(new Error('This phone cannot reach a Bluetooth printer'));
    }
    return navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: BT_SERVICES
    }).then(device => {
      const other = savedPrinters()[slot === 0 ? 1 : 0];
      const otherLive = printerLinks[slot === 0 ? 1 : 0];
      const otherId = (otherLive && otherLive.device.id) || (other && other.id);
      if (otherId && otherId === device.id) throw new Error('That printer is already the other one');
      attachLink(slot, device);
      rememberPrinter(slot, device);
      needPick[slot] = false;
      return device.name || ('Printer ' + (slot + 1));
    });
  }

  function forgetPrinter(slot) {
    const slots = slot === 0 || slot === 1 ? [slot] : [0, 1];
    slots.forEach(i => {
      const link = printerLinks[i];
      if (link) {
        try { link.device.gatt.disconnect(); } catch (err) { /* already closed */ }
      }
      printerLinks[i] = null;
      needPick[i] = false;
    });
    const list = savedPrinters();
    slots.forEach(i => { list[i] = null; });
    localStorage.setItem(BT_KEY, JSON.stringify(list));
    localStorage.removeItem('benne_bt_id');
  }

  async function resolvePrinter(slot) {
    if (printerLinks[slot]) return printerLinks[slot].device;
    const saved = savedPrinters()[slot];
    if (!saved || !navigator.bluetooth || !navigator.bluetooth.getDevices) return null;
    let devices = [];
    try {
      devices = await navigator.bluetooth.getDevices();
    } catch (err) {
      return null;
    }
    const device = devices.find(d => d.id === saved.id);
    if (!device) return null;
    attachLink(slot, device);
    return device;
  }

  function printerName(slot) {
    const saved = savedPrinters()[slot];
    return (printerLinks[slot] && printerLinks[slot].device.name) || (saved && saved.name) || ('Printer ' + (slot + 1));
  }

  function dropWriter(slot) {
    const link = printerLinks[slot];
    if (!link) return;
    link.writer = null;
    try {
      if (link.device.gatt && link.device.gatt.connected) link.device.gatt.disconnect();
    } catch (err) { /* already closed */ }
  }

  async function connectWriter(slot) {
    const link = printerLinks[slot];
    const device = link && link.device;
    if (!device) throw new Error('Choose the printer again');
    if (link.writer && device.gatt && device.gatt.connected) return link.writer;
    const server = device.gatt.connected ? device.gatt : await device.gatt.connect();
    const services = [];
    for (const uuid of BT_SERVICES) {
      try { services.push(await server.getPrimaryService(uuid)); } catch (err) { /* not this service */ }
    }
    try {
      (await server.getPrimaryServices()).forEach(service => {
        if (!services.some(have => have.uuid === service.uuid)) services.push(service);
      });
    } catch (err) { /* the known list above is the set this phone will allow */ }
    let writer = null;
    for (const service of services) {
      try {
        const chars = await service.getCharacteristics();
        writer = chars.find(c => c.properties.writeWithoutResponse || c.properties.write) || null;
        if (writer) break;
      } catch (err) { /* characteristic list blocked */ }
    }
    if (!writer) throw new Error('That device is not the receipt printer');
    link.writer = writer;
    return writer;
  }

  async function writeBytes(writer, payload) {
    const data = payload instanceof Uint8Array ? payload : escposFromTags(payload, false);
    for (let i = 0; i < data.length; i += 20) {
      const slice = data.slice(i, i + 20);
      if (writer.properties.writeWithoutResponse) await writer.writeValueWithoutResponse(slice);
      else await writer.writeValue(slice);
    }
  }

  async function writeToLink(slot, payload) {
    try {
      await writeBytes(await connectWriter(slot), payload);
    } catch (err) {
      dropWriter(slot);
      await new Promise(resolve => setTimeout(resolve, 350));
      await writeBytes(await connectWriter(slot), payload);
    }
  }

  /** Look up the saved printer after a reload and connect it before the next bill. */
  async function restorePrinters() {
    if (!navigator.bluetooth || !navigator.bluetooth.getDevices) return;
    if (printerApp() !== 'thermer') return;
    for (const slot of [0, 1]) {
      if (!savedPrinters()[slot] || needPick[slot]) continue;
      try {
        const device = await resolvePrinter(slot);
        if (device) await connectWriter(slot);
      } catch (err) {
        dropWriter(slot);
      }
    }
  }

  function pickFailed(slot, err) {
    if (err && err.name === 'NotFoundError') throw err;
    needPick[slot] = true;
    const why = err && err.message ? String(err.message) : '';
    if (/gesture|activation|user cancelled|Must be handling/i.test(why) || (err && err.name === 'NotAllowedError')) {
      throw new Error('Tap Print and choose the printer');
    }
    throw new Error(why || 'Tap Print and choose the printer');
  }

  async function printSlot(slot, payload, picked) {
    if (picked) {
      await picked;
    } else {
      const device = await resolvePrinter(slot);
      if (device) {
        try {
          await writeToLink(slot, payload);
          needPick[slot] = false;
          return;
        } catch (err) {
          dropWriter(slot);
        }
      }
      try {
        await choosePrinter(slot);
      } catch (err) {
        pickFailed(slot, err);
      }
    }
    await writeToLink(slot, payload);
    needPick[slot] = false;
  }

  /**
   * Sends the slip to each chosen printer, first then second.
   * One failure still leaves the other printer's slip in place.
   * The picker starts on this tap when no printer is saved, or when the last
   * reconnect could not open it after the tap had already been used.
   */
  function printBluetooth(payload) {
    if (!navigator.bluetooth || !navigator.bluetooth.requestDevice) return Promise.resolve(false);
    const saved = savedPrinters();
    const have = saved.some(Boolean) || printerLinks.some(Boolean);
    let pickSlot = -1;
    let picking = null;
    if (!have) {
      pickSlot = 0;
      picking = choosePrinter(0);
    } else {
      const waiting = [0, 1].find(slot => needPick[slot] && (saved[slot] || printerLinks[slot]));
      if (waiting === 0 || waiting === 1) {
        pickSlot = waiting;
        picking = choosePrinter(waiting);
      }
    }
    if (picking) picking = picking.catch(err => { pickFailed(pickSlot, err); });
    const run = printChain.then(async () => {
      if (picking && pickSlot === 0 && !have) await picking;
      const slots = [0, 1].filter(slot => savedPrinters()[slot] || printerLinks[slot] || slot === pickSlot);
      const results = [];
      for (const slot of slots) {
        const name = printerName(slot);
        try {
          await printSlot(slot, payload, slot === pickSlot ? picking : null);
          results.push({ name: printerName(slot), ok: true });
        } catch (err) {
          if (err && err.name === 'NotFoundError') throw err;
          results.push({ name, ok: false, message: (err && err.message) || (name + ' did not print') });
        }
      }
      const ok = results.filter(r => r.ok);
      const bad = results.filter(r => !r.ok);
      if (!ok.length) throw new Error(bad.map(r => r.message).join('. ') || 'Could not reach the printer');
      return {
        ok: true,
        warn: bad.length > 0,
        message: bad.length
          ? bad.map(r => r.message).join('. ')
          : (ok.length > 1 ? 'Printed on ' + ok.length + ' printers' : 'Printed')
      };
    });
    printChain = run.catch(() => {});
    return run;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') restorePrinters();
  });

  /**
   * These printers drop the whole bill if they see a size or bold command
   * (ESC ! or GS !). Center and right are done with spaces, then the bytes
   * are the same plain slip that was printing before: init, left, font A, text.
   */
  function escposFromTags(markup, tear) {
    const bytes = [0x1b, 0x40, 0x1b, 0x61, 0x00, 0x1b, 0x4d, 0x00];
    String(markup).split('\n').forEach(line => {
      const tagged = line.match(/^<(\d)(\d)(\d)>(.*)$/);
      let align = 0;
      let text = line;
      if (tagged) {
        align = Number(tagged[2]);
        text = tagged[4];
      }
      text = String(text || '')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[<>]/g, '');
      if (!text.trim()) return;
      if (align === 1 || align === 2) {
        slipWrap(text, SLIP_COLS).forEach(part => {
          const gap = SLIP_COLS - part.length;
          const placed = gap > 0
            ? (align === 1 ? ' '.repeat(Math.floor(gap / 2)) : ' '.repeat(gap)) + part
            : part;
          pushSlipLine(bytes, placed);
        });
        return;
      }
      pushSlipLine(bytes, text);
    });
    bytes.push(0x1b, 0x64, tear ? 0x08 : 0x04);
    return new Uint8Array(bytes);
  }

  function pushSlipLine(bytes, text) {
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      bytes.push(code > 31 && code < 127 ? code : 0x20);
    }
    bytes.push(0x0a);
  }

  function escpos(text) {
    return escposFromTags(text, false);
  }

  return {
    SERVICES, PAY_MODES, EXPENSE_CATEGORIES,
    isOn, gstOn, taxPercent, deviceCode, setDeviceCode, nextBillNo, tokenLabel,
    SESSIONS, sessionOf, currentSession, sessionReport, printSession, repriceOpen,
    categories, menuItems, itemsFor, paymentsFor, paidSum, priceOf, extraDiscount, repriceDiscounts, due,
    current, resume, addItem, setQty, setNote, updateBill, discard, isCovered, closeCoveredBills, dietMark,
    takePayment, voidPayment, voidBill, dayBills, dayFigures, prepareSync, markResynced, clearTrialBills, ensureSetup,
    qtyLabel, receiptPrefs, printerApp, printerSlots, choosePrinter, forgetPrinter, restorePrinters, printBill
  };
})();
