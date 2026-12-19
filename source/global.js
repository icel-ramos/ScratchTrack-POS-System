// Mobile Navigation Drawer Toggle
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.toggle('open');
}

// Counter POS Live Cart Logic
let posCart = [
  { name: 'Red Hot (₱20)', price: 20, qty: 2 },
  { name: 'Super Go Bananas (₱50)', price: 50, qty: 1 },
  { name: 'Keno (₱100)', price: 100, qty: 1 }
];
let posPayout = 50;

function addCardToCart(name, price) {
  const existing = posCart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    posCart.push({ name, price, qty: 1 });
  }
  renderPosCart();
}

function updateCartQty(index, delta) {
  posCart[index].qty += delta;
  if (posCart[index].qty <= 0) posCart.splice(index, 1);
  renderPosCart();
}

function applyWinningPayout() {
  const input = document.getElementById('payoutAmount');
  const val = parseFloat(input?.value || 0);
  if (val > 0) {
    posPayout += val;
    input.value = '';
    renderPosCart();
  }
}

function clearPosCart() {
  posCart = [];
  posPayout = 0;
  renderPosCart();
}

function renderPosCart() {
  const listEl = document.getElementById('cartItems');
  if (!listEl) return;

  let gross = 0;
  listEl.innerHTML = posCart.map((item, i) => {
    const sub = item.price * item.qty;
    gross += sub;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #E2E8F0;">
        <span>${item.name}</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="btn btn-outline" style="padding:2px 8px;" onclick="updateCartQty(${i}, -1)">-</button>
          <strong>${item.qty}</strong>
          <button class="btn btn-outline" style="padding:2px 8px;" onclick="updateCartQty(${i}, 1)">+</button>
          <strong style="min-width:65px;text-align:right;">₱${sub.toFixed(2)}</strong>
        </div>
      </div>`;
  }).join('');

  if (posPayout > 0) {
    listEl.innerHTML += `
      <div style="display:flex;justify-content:space-between;padding:8px 0;color:#CE1126;font-weight:600;">
        <span>Winning Payouts Deducted</span>
        <span>-₱${posPayout.toFixed(2)}</span>
      </div>`;
  }

  const netDue = gross - posPayout;
  const comm = gross * 0.10;
  document.getElementById('posGross').textContent = `₱${gross.toFixed(2)}`;
  document.getElementById('posLessPayout').textContent = `-₱${posPayout.toFixed(2)}`;
  document.getElementById('posComm').textContent = `₱${comm.toFixed(2)}`;
  document.getElementById('posNetDue').textContent = `₱${netDue.toFixed(2)}`;
  computeChange();
}

function computeChange() {
  const netText = document.getElementById('posNetDue')?.textContent.replace(/[₱,]/g, '') || '0';
  const net = parseFloat(netText);
  const tendered = parseFloat(document.getElementById('cashTendered')?.value || 0);
  const changeEl = document.getElementById('changeDue');
  if (changeEl) changeEl.textContent = `₱${Math.max(0, tendered - net).toFixed(2)}`;
}

// Daily Scratch Card Closing Auto-Calculation
function computeDailyClosing() {
  const rows = document.querySelectorAll('.closing-row');
  if (!rows.length) return;
  let totalGross = 0;

  rows.forEach(row => {
    const price = parseFloat(row.dataset.price);
    const open = parseInt(row.querySelector('.open-qty').value || 0);
    const restock = parseInt(row.querySelector('.restock-qty').value || 0);
    const end = parseInt(row.querySelector('.end-qty').value || 0);
    const sold = Math.max(0, (open + restock) - end);
    const sales = sold * price;
    totalGross += sales;
    row.querySelector('.sold-cell').textContent = sold;
    row.querySelector('.sales-cell').textContent = `₱${sales.toFixed(2)}`;
  });

  const payouts = parseFloat(document.getElementById('closingPayouts')?.value || 0);
  const cashCount = parseFloat(document.getElementById('closingCashCount')?.value || 0);
  const expectedCash = totalGross - payouts;
  const variance = cashCount - expectedCash;

  document.getElementById('closingGross').textContent = `₱${totalGross.toFixed(2)}`;
  document.getElementById('closingComm').textContent = `₱${(totalGross * 0.10).toFixed(2)}`;
  document.getElementById('closingExpected').textContent = `₱${expectedCash.toFixed(2)}`;

  const varEl = document.getElementById('closingVariance');
  varEl.textContent = `₱${variance.toFixed(2)}`;
  varEl.className = variance === 0 ? 'badge badge-green' : 'badge badge-amber';
}

// Lotto Sales Cash Variance Calculation
function computeLottoVariance() {
  const net = parseFloat(document.getElementById('lottoNet')?.value || 0);
  const cash = parseFloat(document.getElementById('lottoCash')?.value || 0);
  const diff = cash - net;
  const badge = document.getElementById('lottoVarianceBadge');
  if (badge) {
    badge.textContent = diff === 0 ? `₱0.00 (Balanced)` : `₱${diff.toFixed(2)} (Flagged)`;
    badge.className = diff === 0 ? 'badge badge-green' : 'badge badge-amber';
  }
}

// Initialize active page calculations on load
document.addEventListener('DOMContentLoaded', () => {
  renderPosCart();
  computeDailyClosing();
});
