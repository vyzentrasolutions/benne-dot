/** Items sold in one 12-hour session, printed on the same 58 mm roll as a bill. */
Views.reports = {
  title: 'Reports',
  refreshOn: ['Bills', 'BillItems'],
  date: '',
  session: '',

  render(el) {
    if (!this.date) this.date = U.today();
    if (!this.session) this.session = Cafe.currentSession().id;
    const report = Cafe.sessionReport(this.date, this.session);
    const discount = report.discount > 0
      ? `<tr><td colspan="3">Items</td><td class="text-end">${U.inr(report.gross)}</td></tr>
         <tr><td colspan="3">Discount</td><td class="text-end">− ${U.inr(report.discount)}</td></tr>`
      : '';
    el.innerHTML = `
      <div class="card mb-3">
        <div class="card-body">
          <div class="row g-3 align-items-end">
            <div class="col-sm-5 col-lg-4">
              <label class="form-label" for="report-date">Date</label>
              <input class="form-control" type="date" id="report-date" value="${U.esc(this.date)}">
            </div>
            <div class="col-sm-7 col-lg-5">
              <span class="form-label d-block">Session</span>
              <div class="btn-group" role="group" aria-label="Session">
                ${Cafe.SESSIONS.map(s => `<button type="button" class="btn ${this.session === s.id ? 'btn-primary' : 'btn-outline-primary'}" data-session="${s.id}">${s.label}</button>`).join('')}
              </div>
            </div>
            <div class="col-lg-3">
              <button type="button" class="btn btn-primary w-100" id="report-print"><i class="bx bx-printer me-1"></i>Print</button>
            </div>
          </div>
          <p class="text-muted small mb-0 mt-3">${U.esc(U.fmtDate(report.date))} · ${U.esc(report.label)} · ${U.esc(report.range)} · ${report.count} paid bill${report.count === 1 ? '' : 's'}</p>
        </div>
      </div>
      <div class="card">
        <div class="table-responsive">
          <table class="table mb-0">
            <thead>
              <tr>
                <th>Item</th>
                <th class="text-end">Qty</th>
                <th class="text-end">Rate</th>
                <th class="text-end">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${report.lines.length
                ? report.lines.map(l => `<tr>
                    <td>${U.esc(l.name)}</td>
                    <td class="text-end">${Cafe.qtyLabel(l.qty)}</td>
                    <td class="text-end">${U.inr(l.rate)}</td>
                    <td class="text-end">${U.inr(l.amount)}</td>
                  </tr>`).join('')
                : '<tr><td colspan="4" class="text-center text-muted py-4">Nothing sold in this session.</td></tr>'}
            </tbody>
            <tfoot>
              ${discount}
              <tr class="fw-bold"><td colspan="3">Total</td><td class="text-end">${U.inr(report.taken)}</td></tr>
            </tfoot>
          </table>
        </div>
      </div>`;
    el.querySelector('#report-date').addEventListener('change', e => {
      if (!e.target.value) return;
      this.date = e.target.value;
      this.render(el);
    });
    el.querySelectorAll('[data-session]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.session = btn.dataset.session;
        this.render(el);
      });
    });
    el.querySelector('#report-print').addEventListener('click', () => {
      Cafe.printSession(this.date, this.session);
    });
  }
};
