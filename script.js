let items = JSON.parse(localStorage.getItem("invoiceItems") || "[]");
const TAX_RATE = 0.18;

function format(n) {
  return Number(n).toLocaleString('en-IN', {minimumFractionDigits:2, maximumFractionDigits:2});
}

function validateItem(name, qty, price, discount) {
  if (!name.trim()) return 'Item name required';
  if (!qty || qty<=0) return 'Quantity must be positive number';
  if (!price || price<=0) return 'Price must be positive number';
  if (discount < 0) return 'Discount can\'t be negative';
  if (discount > 100) return 'Discount cannot exceed 100%';
  return '';
}

function storeItems() {
  localStorage.setItem('invoiceItems', JSON.stringify(items));
}

function renderTable() {
  let tbody = document.querySelector('#invoiceTable tbody');
  tbody.innerHTML = items.length ? "" : '<tr><td colspan="6">No items</td></tr>';
  items.forEach((item, idx) => {
    let total = item.quantity * item.price;
    let discountAmt = total * (item.discount / 100 || 0);
    let lineTotal = total - discountAmt;
    tbody.innerHTML += `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>${format(item.price)}</td>
        <td>${item.discount ? format(item.discount) : "0"}</td>
        <td>${format(lineTotal)}</td>
        <td><button type="button" onclick="removeItem(${idx})">Remove</button></td>
      </tr>`;
  });
  renderSummary();
}

function renderSummary() {
  let subtotal = 0, discountSum = 0;
  items.forEach(item => {
    let total = item.quantity * item.price;
    let discountAmt = total * (item.discount / 100 || 0);
    subtotal += total;
    discountSum += discountAmt;
  });
  let afterDiscount = subtotal - discountSum;
  let tax = afterDiscount * TAX_RATE;
  let grandTotal = afterDiscount + tax;
  document.getElementById('invoiceSummary').innerHTML = `
    <p>Subtotal: ₹${format(subtotal)}</p>
    <p>Total Discount: ₹${format(discountSum)}</p>
    <p>Tax (GST 18%): ₹${format(tax)}</p>
    <hr>
    <strong>Grand Total: ₹${format(grandTotal)}</strong>
  `;
}

document.getElementById('itemForm').onsubmit = function(e) {
  e.preventDefault();
  let name = document.getElementById('itemName').value;
  let qty = +document.getElementById('quantity').value;
  let price = +document.getElementById('price').value;
  let discount = +document.getElementById('discount').value || 0;
  let error = validateItem(name, qty, price, discount);
  if (error) { alert(error); return; }
  items.push({name, quantity:qty, price, discount});
  storeItems();
  renderTable();
  this.reset();
};

window.removeItem = function(idx) {
  items.splice(idx,1);
  storeItems();
  renderTable();
};

window.resetInvoice = function() {
  if (confirm("Reset form and clear all items?")) {
    items = [];
    storeItems();
    renderTable();
    document.getElementById('itemForm').reset();
  }
};

renderTable();
