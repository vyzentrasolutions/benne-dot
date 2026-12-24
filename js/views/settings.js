/** Café profile, this counter's bill prefix, install and sync. */
Views.settings = {
  title: 'Settings',

  FIELDS: [
    { key: 'company_name', label: 'Café name', required: true },
    { key: 'address', label: 'Address', type: 'textarea' },
    { key: 'phone', label: 'Phone', inputmode: 'tel' },
    { key: 'gstin', label: 'GSTIN' },
    { key: 'upi_id', label: 'UPI ID', placeholder: 'ace@upi' },
    { key: 'tax_percent', label: 'GST % included in menu prices', inputmode: 'decimal', placeholder: '5' },
    { key: 'receipt_footer', label: 'Line at the bottom of the bill', type: 'textarea' }
  ],

  render(el) {
    const s = Store.settings();
    const field = f => {
      const value = U.esc(s[f.key] != null ? s[f.key] : '');
      const attrs = `class="form-control" id="set-${f.key}" name="${f.key}" ${f.required ? 'required' : ''} ${f.inputmode ? `inputmode="${f.inputmode}"` : ''} ${f.placeholder ? `placeholder="${U.esc(f.placeholder)}"` : ''}`;
      const input = f.type === 'textarea'
        ? `<textarea ${attrs} rows="2">${value}</textarea>`
        : `<input ${attrs} value="${value}">`;
      return `<div class="col-md-6"><label class="form-label" for="set-${f.key}">${f.label}</label>${input}</div>`;
    };
    el.innerHTML = `
      <div class="row g-4">
        <div class="col-xl-7">
          <form class="card" id="company-form">
            <h5 class="card-header">Café profile</h5>
            <div class="card-body">
              <p class="text-muted small">Printed on the bill. Menu prices already include GST.</p>
              <div class="form-check mb-3">
                <input class="form-check-input" type="checkbox" id="gst-enabled" ${Cafe.gstOn() ? 'checked' : ''}>
                <label class="form-check-label" for="gst-enabled">Charge GST</label>
              </div>
              <div class="row g-3">${this.FIELDS.map(field).join('')}</div>
            </div>
            <div class="card-footer">
              <button class="btn btn-primary" type="submit"><i class="bx bx-save me-1"></i>Save profile</button>
            </div>
          </form>
          ${this.discountCard()}
          ${this.receiptCard()}
        </div>
        <div class="col-xl-5">
          <div class="card mb-4"><h5 class="card-header">Sync & data</h5><div class="card-body" id="sync-card"></div></div>
          ${this.installCard()}
          <form class="card mb-4" id="device-form">
            <h5 class="card-header">This counter</h5>
            <div class="card-body">
              <label class="form-label" for="device-code">Bill prefix</label>
              <input class="form-control text-uppercase" id="device-code" maxlength="4" value="${U.esc(Cafe.deviceCode())}" required>
              <div class="form-text mb-3">Each device gets its own numbers, such as ${U.esc(Cafe.deviceCode())}-0042, so a bill can be printed while offline.</div>
              <label class="form-label" for="device-name">Device name</label>
              <input class="form-control" id="device-name" maxlength="40" value="${U.esc(Auth.deviceName())}" placeholder="Front counter">
              <div class="form-text">Recorded as who saved a row.</div>
              <button class="btn btn-outline-primary mt-3" type="submit">Save</button>
            </div>
          </form>
          <div class="card">
            <h5 class="card-header">Account</h5>
            <div class="card-body">
              ${this.passwordFields()}
              <button class="btn btn-outline-danger w-100" id="logout-btn" type="button"><i class="bx bx-log-out me-1"></i>Log out</button>
              <p class="small text-muted text-center mt-3 mb-0">Version ${U.esc(APP_CONFIG.version)}</p>
            </div>
          </div>
        </div>
      </div>`;
    this.syncCard();
    if (this.unsub) this.unsub();
    this.unsub = Sync.onStatus(() => { if (document.getElementById('sync-card')) this.syncCard(); });
    el.querySelector('#company-form').addEventListener('submit', e => this.saveProfile(e));
    el.querySelector('#discount-form')?.addEventListener('submit', e => this.saveDiscount(e));
    el.querySelectorAll('[name="discount-type"]').forEach(input => {
      input.addEventListener('change', () => this.showDiscountType(el));
    });
    el.querySelector('#gst-enabled')?.addEventListener('change', e => this.saveGst(e.target));
    el.querySelectorAll('[data-print-flag]').forEach(input => {
      input.addEventListener('change', () => this.saveReceipt(input));
    });
    el.querySelector('#printer-app')?.addEventListener('change', e => {
      this.savePrinter(e.target);
      el.querySelector('#bt-printers')?.classList.toggle('d-none', e.target.value !== 'thermer');
    });
    el.querySelectorAll('[data-bt-choose]').forEach(btn => {
      btn.addEventListener('click', () => this.chooseBt(el, Number(btn.dataset.btChoose)));
    });
    el.querySelectorAll('[data-bt-forget]').forEach(btn => {
      btn.addEventListener('click', () => {
        Cafe.forgetPrinter(Number(btn.dataset.btForget));
        this.paintPrinters(el);
        UI.toast('Printer removed');
      });
    });
    el.querySelector('#device-form').addEventListener('submit', e => {
      e.preventDefault();
      try {
        Cafe.setDeviceCode(el.querySelector('#device-code').value);
        Auth.setDeviceName(el.querySelector('#device-name').value);
        UI.toast('This counter was saved');
        this.render(el);
      } catch (err) {
        UI.toast(err.message, 'danger');
      }
    });
    el.querySelector('#password-form')?.addEventListener('submit', e => this.changePassword(e));
    el.querySelector('#logout-btn').addEventListener('click', () => this.logout());
    el.querySelector('#install-btn')?.addEventListener('click', async () => {
      if (await App.install.prompt()) return;
      this.render(el);
    });
  },

  syncCard() {
    const card = document.getElementById('sync-card');
    if (!card) return;
    const url = Api.url();
    const local = localStorage.getItem('benne_local') === '1' || !url;
    const field = `
      <label class="form-label" for="sheet-url">Apps Script URL</label>
      <input class="form-control form-control-sm mb-2" id="sheet-url" value="${U.esc(url)}" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" spellcheck="false">
      <p class="form-text">Deploy the Sheet as a web app and paste the address that ends with /exec.</p>
      <button class="btn btn-primary btn-sm" id="sheet-save" type="button">Save</button>`;
    if (local) {
      card.innerHTML = `${field}
        <p class="small text-muted mt-3 mb-0">Bills stay on this device until a URL is saved. Log in once after that and the waiting changes are sent to the Sheet.</p>`;
    } else {
      const s = Sync.status();
      card.innerHTML = `${field}
        <dl class="row mt-3 mb-3 small">
          <dt class="col-6 text-muted fw-normal">Status</dt><dd class="col-6 text-end mb-1">${U.esc(s.state)}</dd>
          <dt class="col-6 text-muted fw-normal">Last synced</dt><dd class="col-6 text-end mb-1">${U.timeAgo(s.lastSync)}</dd>
          <dt class="col-6 text-muted fw-normal">Waiting to save</dt><dd class="col-6 text-end mb-1">${s.pending}</dd>
        </dl>
        ${s.message ? `<div class="alert alert-warning small py-2">${U.esc(s.message)}</div>` : ''}
        <div class="d-grid gap-2">
          <button class="btn btn-outline-primary" id="sync-now" type="button"><i class="bx bx-refresh me-1"></i>Sync now</button>
          <button class="btn btn-outline-secondary" id="reload-data" type="button"><i class="bx bx-data me-1"></i>Reload all data</button>
        </div>`;
      card.querySelector('#sync-now').addEventListener('click', () => Sync.now());
      card.querySelector('#reload-data').addEventListener('click', () => this.reloadAll());
    }
    card.querySelector('#sheet-save').addEventListener('click', () => this.saveSheet());
  },

  saveSheet() {
    const input = document.getElementById('sheet-url');
    if (!input) return;
    let next = input.value.trim();
    if (next && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\/?$/.test(next)) {
      UI.toast('Paste the web app URL. It starts with https://script.google.com and ends with /exec.', 'danger');
      return;
    }
    next = next.replace(/\/$/, '');
    const prev = Api.url();
    if (next === prev) { UI.toast('That URL is already saved', 'info'); return; }
    Api.setUrl(next);
    Sync.stop();
    if (!next) {
      localStorage.setItem('benne_token', 'local');
      localStorage.setItem('benne_token_exp', String(Date.now() + 365 * 86400000));
      localStorage.setItem('benne_local', '1');
      UI.toast('Saved on this device');
      UI.renderSyncStatus({ state: 'local', message: 'Saved on this device until a Google Sheet is connected.', pending: Store.pendingCount() });
      this.syncCard();
      return;
    }
    localStorage.removeItem('benne_token');
    localStorage.removeItem('benne_token_exp');
    localStorage.removeItem('benne_local');
    UI.toast('URL saved. Log in to send this device’s bills to the Sheet.');
    App.showLogin();
  },

  installCard() {
    const ins = App.install;
    let body;
    if (ins.isInstalled()) {
      body = '<p class="small mb-0"><i class="bx bx-check-circle text-success me-1"></i>Running as an installed app on this device.</p>';
    } else if (ins.canPrompt()) {
      body = `<p class="small text-muted">Add Benne Dot to this device's home screen. It opens full screen and keeps working on a weak connection.</p>
        <button class="btn btn-primary w-100" id="install-btn" type="button"><i class="bx bx-download me-1"></i>Install app</button>`;
    } else if (ins.isIos()) {
      body = `<p class="small text-muted mb-2">On iPhone, add it from Safari:</p>
        <ol class="small text-muted mb-0 ps-3">
          <li class="mb-1">Open this site in <b>Safari</b>.</li>
          <li class="mb-1">Tap <b>Share</b>.</li>
          <li>Tap <b>Add to Home Screen</b>.</li>
        </ol>`;
    } else {
      body = '<p class="small text-muted mb-0">Open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>';
    }
    return `<div class="card mb-4"><h5 class="card-header">Install on this device</h5><div class="card-body">${body}</div></div>`;
  },

  discountCard() {
    const s = Store.settings();
    const type = s.discount_type === 'category' ? 'category' : 'group';
    const cats = Cafe.categories().map(cat => {
      const key = 'discount_cat_' + cat.id;
      const value = s[key] != null && s[key] !== '' ? U.esc(s[key]) : '';
      return `<div class="col-md-6">
        <label class="form-label" for="disc-${U.esc(cat.id)}">${U.esc(cat.name)} %</label>
        <input class="form-control" id="disc-${U.esc(cat.id)}" data-discount-cat="${U.esc(cat.id)}" inputmode="decimal" value="${value}" placeholder="0">
      </div>`;
    }).join('');
    return `
      <form class="card mt-4" id="discount-form">
        <h5 class="card-header">Discount</h5>
        <div class="card-body">
          <p class="text-muted small">The percent is taken off an open bill automatically. A paid bill keeps the discount it was closed with.</p>
          <div class="form-check">
            <input class="form-check-input" type="radio" name="discount-type" id="discount-group" value="group" ${type === 'group' ? 'checked' : ''}>
            <label class="form-check-label" for="discount-group">Group discount</label>
            <div class="form-text">One percent off the whole bill.</div>
          </div>
          <div class="form-check mb-3">
            <input class="form-check-input" type="radio" name="discount-type" id="discount-category" value="category" ${type === 'category' ? 'checked' : ''}>
            <label class="form-check-label" for="discount-category">Category discount</label>
            <div class="form-text">A percent for each menu category.</div>
          </div>
          <div id="discount-group-fields" class="${type === 'group' ? '' : 'd-none'}">
            <label class="form-label" for="discount-group-pct">Discount %</label>
            <input class="form-control" id="discount-group-pct" inputmode="decimal" value="${s.discount_group_pct != null && s.discount_group_pct !== '' ? U.esc(s.discount_group_pct) : ''}" placeholder="0">
          </div>
          <div id="discount-category-fields" class="row g-3 ${type === 'category' ? '' : 'd-none'}">${cats}</div>
        </div>
        <div class="card-footer">
          <button class="btn btn-primary" type="submit">Save discount</button>
        </div>
      </form>`;
  },

  showDiscountType(el) {
    const type = el.querySelector('[name="discount-type"]:checked')?.value || 'group';
    el.querySelector('#discount-group-fields')?.classList.toggle('d-none', type !== 'group');
    el.querySelector('#discount-category-fields')?.classList.toggle('d-none', type !== 'category');
  },

  readPct(value, label) {
    const raw = String(value || '').trim();
    if (!raw) return '0';
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error(label + ' should be between 0 and 100');
    return String(n);
  },

  async saveDiscount(e) {
    e.preventDefault();
    const form = e.target;
    const type = form.querySelector('[name="discount-type"]:checked')?.value === 'category' ? 'category' : 'group';
    try {
      const prev = { ...Store.settings() };
      const ops = [['Settings', { id: 'discount_type', key: 'discount_type', value: type }]];
      ops.push(['Settings', { id: 'discount_group_pct', key: 'discount_group_pct', value: this.readPct(form.querySelector('#discount-group-pct').value, 'Group discount') }]);
      form.querySelectorAll('[data-discount-cat]').forEach(input => {
        const key = 'discount_cat_' + input.dataset.discountCat;
        ops.push(['Settings', { id: key, key, value: this.readPct(input.value, 'Category discount') }]);
      });
      await Store.saveMany(ops);
      await Cafe.repriceDiscounts(prev);
      UI.toast('Discount saved');
    } catch (err) {
      UI.toast(err.message, 'danger');
    }
  },

  receiptCard() {
    const prefs = Cafe.receiptPrefs();
    const row = (key, on, label, help) => `
      <div class="form-check mb-3">
        <input class="form-check-input" type="checkbox" id="print-${key}" data-print-flag="${key}" ${on ? 'checked' : ''}>
        <label class="form-check-label" for="print-${key}">${label}</label>
        <div class="form-text">${help}</div>
      </div>`;
    return `
      <form class="card mt-4" id="print-form">
        <h5 class="card-header">Receipts</h5>
        <div class="card-body pb-0">
          <p class="text-muted small">On the phone, Print sends the bill to each printer chosen below, the first and then the second. On a computer, the browser print window is used.</p>
          <label class="form-label" for="printer-app">How this phone prints</label>
          <select class="form-select mb-1" id="printer-app">
            ${[['thermer', 'Paired printer'], ['rawbt', 'RawBT'], ['ask', 'Ask each time']].map(([value, label]) =>
              `<option value="${value}" ${Cafe.printerApp() === value ? 'selected' : ''}>${label}</option>`).join('')}
          </select>
          <div class="form-text mb-3">Paired printer sends the bill straight to the printers. Print reconnects a saved printer. Choose is for the first time, or when Print asks for the printer again. RawBT and Ask each time hand it to another app.</div>
          <div id="bt-printers" class="${Cafe.printerApp() === 'thermer' ? '' : 'd-none'}">
            ${Cafe.printerSlots().map(slot => `
              <div class="d-flex justify-content-between align-items-center gap-2 mb-3">
                <div class="min-w-0">
                  <div class="fw-semibold">Printer ${slot.slot + 1}</div>
                  <div class="small text-muted text-truncate" id="bt-name-${slot.slot}">${U.esc(slot.name || 'Not chosen')}</div>
                </div>
                <div class="d-flex gap-2 flex-shrink-0">
                  <button type="button" class="btn btn-sm btn-outline-primary" data-bt-choose="${slot.slot}">Choose</button>
                  <button type="button" class="btn btn-sm btn-outline-secondary ${slot.name ? '' : 'd-none'}" data-bt-forget="${slot.slot}">Remove</button>
                </div>
              </div>`).join('')}
          </div>
          ${row('print_customer', prefs.customer, 'Customer bill', 'Café name, items with rates, GST, total and payment.')}
          ${row('print_counter', prefs.counter, 'Counter slip', 'Bill number, table and quantities only. No prices.')}
        </div>
      </form>`;
  },

  paintPrinters(el) {
    Cafe.printerSlots().forEach(slot => {
      const name = el.querySelector('#bt-name-' + slot.slot);
      if (name) name.textContent = slot.name || 'Not chosen';
      const remove = el.querySelector('[data-bt-forget="' + slot.slot + '"]');
      if (remove) remove.classList.toggle('d-none', !slot.name);
    });
  },

  async chooseBt(el, slot) {
    try {
      const name = await Cafe.choosePrinter(slot);
      this.paintPrinters(el);
      UI.toast(name + ' saved');
    } catch (err) {
      if (err && err.name === 'NotFoundError') return;
      UI.toast(err.message || 'Could not choose that printer', 'danger');
    }
  },

  async savePrinter(select) {
    const value = select.value === 'rawbt' || select.value === 'ask' ? select.value : 'thermer';
    try {
      await Store.save('Settings', { id: 'printer_app', key: 'printer_app', value });
      UI.toast(value === 'ask' ? 'The phone will ask which app to use' : 'Printer app saved');
    } catch (err) {
      UI.toast(err.message, 'danger');
    }
  },

  async saveGst(input) {
    const value = input.checked ? 'TRUE' : 'FALSE';
    try {
      await Store.save('Settings', { id: 'gst_enabled', key: 'gst_enabled', value });
      await Cafe.repriceOpen();
      UI.toast(input.checked ? 'GST on' : 'GST off');
    } catch (err) {
      input.checked = !input.checked;
      UI.toast(err.message, 'danger');
    }
  },

  async saveReceipt(input) {
    const key = input.dataset.printFlag;
    const value = input.checked ? 'TRUE' : 'FALSE';
    try {
      await Store.save('Settings', { id: key, key, value });
      UI.toast(input.checked ? 'Receipt on' : 'Receipt off');
    } catch (err) {
      input.checked = !input.checked;
      UI.toast(err.message, 'danger');
    }
  },

  async saveProfile(e) {
    e.preventDefault();
    const form = e.target;
    const tax = Number(form.elements.tax_percent.value);
    if (form.elements.tax_percent.value && (!Number.isFinite(tax) || tax < 0 || tax > 100)) {
      UI.toast('GST percent should be between 0 and 100', 'danger');
      return;
    }
    const changed = this.FIELDS.filter(f => String(form.elements[f.key].value).trim() !== String(Store.settings()[f.key] || ''));
    if (!changed.length) { UI.toast('No changes to save', 'info'); return; }
    await Store.saveMany(changed.map(f => ['Settings', { id: f.key, key: f.key, value: form.elements[f.key].value.trim() }]));
    if (changed.some(f => f.key === 'tax_percent')) await Cafe.repriceOpen();
    UI.toast('Profile saved');
  },

  async reloadAll() {
    if (localStorage.getItem('benne_local') === '1') {
      UI.toast('Connect a Google Sheet before reloading.', 'warning');
      return;
    }
    if (Store.hasPending()) {
      UI.toast('Some changes are still waiting to save. Sync first, then reload.', 'warning');
      return;
    }
    const ok = await UI.confirm({ title: 'Reload all data?', message: 'This re-downloads everything from the Google Sheet.', confirmText: 'Reload', danger: false });
    if (!ok) return;
    UI.showSkeleton();
    try {
      await Sync.initial();
      UI.toast('All data reloaded');
    } catch (err) {
      UI.toast(err.message, 'danger');
    }
    UI.route();
  },

  passwordFields() {
    if (localStorage.getItem('benne_local') === '1' || !Api.url()) {
      return '<p class="small text-muted">Connect the Google Sheet and log in to change the shared password.</p>';
    }
    return `
      <form id="password-form" class="mb-4" autocomplete="off">
        <label class="form-label" for="pw-current">Current password</label>
        <input class="form-control mb-2" type="password" id="pw-current" autocomplete="current-password" required>
        <label class="form-label" for="pw-next">New password</label>
        <input class="form-control mb-2" type="password" id="pw-next" autocomplete="new-password" minlength="6" required>
        <label class="form-label" for="pw-confirm">Confirm new password</label>
        <input class="form-control mb-2" type="password" id="pw-confirm" autocomplete="new-password" minlength="6" required>
        <p class="form-text">At least 6 characters. Other devices will need to log in again.</p>
        <button class="btn btn-outline-primary" type="submit">Change password</button>
      </form>`;
  },

  async changePassword(e) {
    e.preventDefault();
    const form = e.target;
    const current = form.querySelector('#pw-current').value;
    const next = form.querySelector('#pw-next').value;
    const confirm = form.querySelector('#pw-confirm').value;
    if (next.length < 6) { UI.toast('Password must be at least 6 characters', 'danger'); return; }
    if (next !== confirm) { UI.toast('The new passwords do not match', 'danger'); return; }
    const btn = form.querySelector('button');
    btn.disabled = true;
    try {
      await Auth.changePassword(current, next);
      form.reset();
      UI.toast('Password changed. Other devices must log in again.');
    } catch (err) {
      UI.toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  },

  async logout() {
    const pending = Store.pendingCount();
    const ok = await UI.confirm({
      title: 'Log out?',
      message: pending
        ? `${pending} change(s) are still only on this device and will be cleared.`
        : 'This device\'s cached data will be cleared.',
      confirmText: 'Log out'
    });
    if (ok) Auth.logout();
  }
};
