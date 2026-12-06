let S = null;
try {
  S = JSON.parse(localStorage.getItem('mahi_final_v3'));
} catch(e) { S = null; }

if (!S || !S.settings) {
  S = {
    customers: [
      {id:'C001', name:'खाजेकर (दारू)', mobile:'8010746939', address:'Default Group', group:'Default Group', jars:2, prev:80, cur:100, paid:0, adv:0},
      {id:'C002', name:'चंद्रहार खाजेकर साहेब', mobile:'9960289907', address:'Default Group', group:'Default Group', jars:1, prev:280, cur:40, paid:0, adv:0}
    ],
    employees: [{id:'E1', name:'Mithun Bhalerao', role:'Manager', mobile:'9876543210', wallet:12490, balanceJars:-4}],
    deliveries: [],
    payments: [],
    expenses: [],
    groups: ['Default Group','A','B'],
    products: [{name:'पाणी जार', price:20}],
    inventory: {full:100, empty:20, withCust:0},
    prices: {water:20},
    currentUser: null,
    filter: 'Daily',
    users: {adminMobile:'9860982535', adminPin:'9860', staffMobile:'9876543210', staffPin:'1234'},
    settings: {complaint:'9860982535', second:'7378939298', phonepe:'9860982535', timing:'08:00 - 1:30'}
  };
}

let CUR = 'dashboard';
let BULK = {};
let BULK_TAB = 'Bulk';

function save() {
  localStorage.setItem('mahi_final_v3', JSON.stringify(S));
}
function fmt(n) {
  return '₹ ' + Number(n || 0).toFixed(0);
}
function total(c) {
  return (c.prev || 0) + (c.cur || 0) - (c.paid || 0);
}
function toast(m) {
  let t = document.getElementById('toast');
  if (!t) return;
  t.textContent = m;
  t.classList.add('show');
  setTimeout(function(){ t.classList.remove('show'); }, 2000);
}
function doLogin() {
  let m = document.getElementById('lm').value.trim();
  let p = document.getElementById('lp').value.trim();
  let r = document.getElementById('lr').value;
  if (r === 'Admin' && m === S.users.adminMobile && p === S.users.adminPin) {
    S.currentUser = {role:'Admin', name:'Admin'};
    save(); renderTabs(); render(); return;
  }
  if (r === 'Staff' && m === S.users.staffMobile && p === S.users.staffPin) {
    S.currentUser = {role:'Staff', name:'Staff'};
    save(); renderTabs(); render(); return;
  }
  if (r === 'Customer') {
    let c = S.customers.find(function(x){ return x.mobile === m; });
    if (c && p === '1234') {
      S.currentUser = {role:'Customer', name:c.name, id:c.id};
      save(); renderTabs(); render(); return;
    }
  }
  toast('Galat Mobile / PIN');
}
function logout() {
  S.currentUser = null;
  save(); renderTabs(); render();
}
function go(p) { CUR = p; render(); }
function renderTabs() {
  let t = document.getElementById('tabs');
  if (!t) return;
  if (!S.currentUser) { t.innerHTML = ''; return; }
  let pages = [['dashboard','Home'],['customers','Customers'],['bulk','Bulk Delivery'],['past','Past'],['billing','Billing'],['payments','Payment Detail'],['expenses','Expenses'],['inventory','Inventory'],['load','Load/Unload'],['groups','Groups'],['products','Products'],['employees','Employees'],['reports','Reports'],['settings','Settings']];
  let html = '';
  for (let i=0;i<pages.length;i++) {
    let cls = (CUR === pages[i][0]) ? 'active' : '';
    html += '<button class="'+cls+'" onclick="go(\''+pages[i][0]+'\')">'+pages[i][1]+'</button>';
  }
  t.innerHTML = html;
}
function render() {
  let a = document.getElementById('app');
  if (!a) return;
  if (!S.currentUser) {
    a.innerHTML = '<div class="card"><h2>माही वॉटर फिल्टर</h2><p>MAHI WATER FILTER</p><label>Role</label><select id="lr"><option>Admin</option><option>Staff</option><option>Customer</option></select><label>Mobile</label><input id="lm" placeholder="Mobile number"><label>PIN</label><input id="lp" type="password" placeholder="PIN"><button onclick="doLogin()">Login</button><p style="font-size:12px">Admin: 9860982535 / 9860<br>Staff: 9876543210 / 1234<br>Customer: Apna Mobile / 1234</p></div>';
    return;
  }
  let head = '<div class="card"><b>Welcome back, माही वॉटर फिल्टर</b> - ' + S.currentUser.name + ' (' + S.currentUser.role + ') <button style="float:right" onclick="logout()">Logout</button></div>';
  if (CUR === 'dashboard') {
    a.innerHTML = head + '<div class="card"><h3>Quick Actions</h3><div class="grid"><div class="gcard" onclick="go(\'bulk\')">Create Delivery</div><div class="gcard" onclick="go(\'customers\')">Create Customer</div><div class="gcard" onclick="go(\'payments\')">Create Payment</div><div class="gcard" onclick="go(\'expenses\')">Create Expense</div></div></div><div class="card"><h3>DASHBOARD</h3><div class="grid"><div class="gcard" onclick="go(\'products\')">Products</div><div class="gcard" onclick="go(\'groups\')">Groups</div><div class="gcard" onclick="go(\'customers\')">Customers</div><div class="gcard" onclick="go(\'load\')">Load/Unload</div><div class="gcard" onclick="go(\'bulk\')">Deliveries</div><div class="gcard" onclick="go(\'billing\')">Monthly Card</div><div class="gcard" onclick="go(\'payments\')">Payments</div><div class="gcard" onclick="go(\'billing\')">Invoices</div><div class="gcard" onclick="go(\'expenses\')">Expenses</div><div class="gcard" onclick="go(\'employees\')">Employees</div><div class="gcard" onclick="go(\'settings\')">Messages</div><div class="gcard" onclick="go(\'reports\')">Reports</div></div></div>';
    return;
  }
  if (CUR === 'customers') {
    let list = '';
    for (let i=0;i<S.customers.length;i++) {
      let c = S.customers[i];
      list += '<div class="custcard"><b>'+c.name+'</b><br>'+c.mobile+' | '+c.group+'<br><div style="display:flex;justify-content:space-between;text-align:center;margin-top:8px"><span><b>'+c.jars+'</b><br>Balance Jar</span><span><b>'+fmt(c.prev)+'</b><br>Past Due</span><span><b>'+fmt(c.cur)+'</b><br>Current Due</span><span style="color:red"><b>'+fmt(total(c))+'</b><br>Total Due</span></div><br><button onclick="whatsapp(\''+c.id+'\')">WhatsApp</button> <button onclick="go(\'payments\')">Payment</button> <button onclick="go(\'billing\')">Billing</button> <button onclick="shareSingle(\''+c.id+'\')">Share</button></div>';
    }
    a.innerHTML = head + '<div class="card"><h3>Customers</h3><p>Filter: '+S.filter+'</p>' + list + '<button onclick="addCustPrompt()">Create Customer</button></div>';
    return;
  }
  if (CUR === 'bulk') {
    let list = '';
    for (let i=0;i<S.customers.length;i++) {
      let c = S.customers[i];
      let b = BULK[c.id] || {d:0, r:0, pay:0, method:'Cash'};
      list += '<div class="custcard"><b>New Delivery - '+c.name+'</b><br><b>पाणी जार</b> - Unbalance Jar: '+c.jars+' | Rate: 20.0/-<br><div style="display:flex;justify-content:space-between"><span>Delivered</span><span><button onclick="chg(\''+c.id+'\',\'d\',-1)">-</button> '+b.d+' <button onclick="chg(\''+c.id+'\',\'d\',1)">+</button></span></div><div style="display:flex;justify-content:space-between"><span>Received</span><span><button onclick="chg(\''+c.id+'\',\'r\',-1)">-</button> '+b.r+' <button onclick="chg(\''+c.id+'\',\'r\',1)">+</button></span></div><div style="display:flex;justify-content:space-between"><span>Received ₹</span><span><button onclick="chg(\''+c.id+'\',\'pay\',-20)">-</button> '+fmt(b.pay)+' <button onclick="chg(\''+c.id+'\',\'pay\',20)">+</button></span></div><div style="text-align:center;color:red;border:1px solid #ddd;padding:6px">Due Amount: '+fmt(total(c)+b.d*20-b.pay)+'</div><div style="display:flex;gap:6px;margin-top:6px"><button style="flex:1;background:#25D366" onclick="shareSingle(\''+c.id+'\')">Share Iska</button><button style="flex:1;background:#fff;color:#0b5ed7;border:1px solid #0b5ed7" onclick="singleEntry(\''+c.id+'\')">Save Iska</button></div></div>';
    }
    a.innerHTML = head + '<div class="card"><h3>Bulk Delivery</h3><label>Date</label><input type="date" id="bdate" value="'+new Date().toISOString().slice(0,10)+'"><label>Shift</label><select id="bshift"><option>Morning</option><option>Evening</option></select>' + list + '<div style="display:flex"><button style="flex:1;background:#fff;color:#0b5ed7;border:1px solid #0b5ed7" onclick="resetBulk()">Reset</button><button style="flex:1" onclick="submitBulk()">Submit</button><button style="flex:1;background:#25D366" onclick="shareBulk()">Share</button></div></div>';
    return;
  }
  if (CUR === 'employees') {
    let list = '';
    for (let i=0;i<S.employees.length;i++) {
      let e = S.employees[i];
      list += '<div class="custcard"><b>'+e.name+'</b><br>'+e.role+' | '+e.mobile+'<br>Wallet: '+Number(e.wallet||0).toFixed(1)+' /- | Balance Jars: '+e.balanceJars+'</div>';
    }
    a.innerHTML = head + '<div class="card"><h3>Employees</h3>' + list + '<button onclick="addEmpPrompt()">+ Add Employee</button></div>';
    return;
  }
  if (CUR === 'payments') {
    let c = S.customers[0];
    let opts = '';
    for (let i=0;i<S.customers.length;i++) { opts += '<option value="'+S.customers[i].id+'">'+S.customers[i].name+'</option>'; }
    a.innerHTML = head + '<div class="card"><h3>Payment Detail</h3><p>Balance Jar: '+c.jars+' | Past Due: '+fmt(c.prev)+' | Current Due: '+fmt(c.cur)+'</p><label>Payment Mode</label><div><label><input type="radio" name="pm" value="Cash" checked> Cash</label> <label><input type="radio" name="pm" value="Online"> Online</label></div><label>Customer</label><select id="payCust">'+opts+'</select><label>Receiver Name</label><input id="recName" value="Mithun Bhalerao"><label>Amount</label><input id="payAmt" type="number" value="100"><label>Date</label><input type="date" id="payDate" value="'+new Date().toISOString().slice(0,10)+'"><label>Remark</label><input id="payRemark" placeholder="Remark"><button onclick="submitPayment()">Share Details</button></div>';
    return;
  }
  if (CUR === 'past') {
    let list = '';
    for (let i=0;i<S.deliveries.length;i++) { let d = S.deliveries[i]; list += '<div>'+d.date+' '+d.shift+' - '+d.custName+' | Del '+d.delivered+' Rec '+d.received+' | '+fmt(d.bill)+' <button onclick="whatsapp(\''+d.cust+'\')">Share</button></div>'; }
    if (!list) list = 'Koi delivery nahi';
    a.innerHTML = head + '<div class="card"><h3>Past Deliveries</h3>' + list + '</div>';
    return;
  }
  if (CUR === 'billing') {
    let opts = '';
    for (let i=0;i<S.customers.length;i++) { opts += '<option value="'+S.customers[i].id+'">'+S.customers[i].name+'</option>'; }
    a.innerHTML = head + '<div class="card"><h3>Billing</h3><select id="sCust">'+opts+'</select><input id="sDel" type="number" value="1"><input id="sRec" type="number" value="1"><input id="sPay" type="number" value="0"><button onclick="singleSubmit()">Save Delivery</button><hr><button onclick="invoice()">Invoice</button></div>';
    return;
  }
  if (CUR === 'expenses') {
    a.innerHTML = head + '<div class="card"><h3>Expenses</h3><input id="eItem" placeholder="Item"><input id="eAmt" type="number" placeholder="Amount"><button onclick="addExpense()">Add Expense</button></div>';
    return;
  }
  if (CUR === 'inventory') {
    a.innerHTML = head + '<div class="card"><h3>Inventory</h3><p>Full: '+S.inventory.full+' | Empty: '+S.inventory.empty+'</p><input id="addFull" type="number" placeholder="Full jar add"><button onclick="addStock()">Add Stock</button></div>';
    return;
  }
  if (CUR === 'load') {
    a.innerHTML = head + '<div class="card"><h3>Load / Unload</h3><input id="lFull" type="number" placeholder="Full Loaded"><input id="lEmpty" type="number" placeholder="Empty Unloaded"><button onclick="loadUnload()">Save Load Sheet</button></div>';
    return;
  }
  if (CUR === 'groups') {
    a.innerHTML = head + '<div class="card"><h3>Groups</h3><input id="gname" placeholder="Group"><button onclick="addGroup()">Add Group</button><hr>' + S.groups.join('<br>') + '</div>';
    return;
  }
  if (CUR === 'products') {
    let list = '';
    for (let i=0;i<S.products.length;i++) { list += '<div>'+S.products[i].name+' - '+fmt(S.products[i].price)+'</div>'; }
    a.innerHTML = head + '<div class="card"><h3>Products</h3>' + list + '<hr><input id="prName" placeholder="Product"><input id="prPrice" type="number" placeholder="Price"><button onclick="addProduct()">Add Product</button></div>';
    return;
  }
  if (CUR === 'reports') {
    let sales = 0; for (let i=0;i<S.deliveries.length;i++) sales += S.deliveries[i].bill;
    let due = 0; for (let i=0;i<S.customers.length;i++) due += total(S.customers[i]);
    a.innerHTML = head + '<div class="card"><h3>Reports</h3><p>Sales: '+fmt(sales)+'</p><p>Due: '+fmt(due)+'</p><button onclick="downloadReport()">Download Report</button></div>';
    return;
  }
  if (CUR === 'settings') {
    a.innerHTML = head + '<div class="card"><h3>Settings</h3><label>Complaint</label><input id="setComplaint" value="'+S.settings.complaint+'"><label>Second</label><input id="setSecond" value="'+S.settings.second+'"><label>PhonePe</label><input id="setPhonepe" value="'+S.settings.phonepe+'"><label>Timing</label><input id="setTiming" value="'+S.settings.timing+'"><button onclick="saveSettings()">Save Settings</button></div>';
    return;
  }
  a.innerHTML = head + '<div class="card"><p>Page khul raha hai...</p></div>';
}
function setFilter(f) { S.filter = f; render(); }
function setBulkTab(t) { BULK_TAB = t; render(); }
function resetBulk() { BULK = {}; render(); }
function chg(id, key, delta) {
  if (!BULK[id]) BULK[id] = {d:0, r:0, pay:0, method:'Cash'};
  BULK[id][key] = Math.max(0, (BULK[id][key] || 0) + delta);
  render();
}
function shareBulk() { if (S.customers.length) whatsapp(S.customers[0].id); }
function shareSingle(id) { whatsapp(id); }
function singleEntry(id) {
  let dateEl = document.getElementById('bdate');
  let shiftEl = document.getElementById('bshift');
  let date = dateEl ? dateEl.value : new Date().toISOString().slice(0,10);
  let shift = shiftEl ? shiftEl.value : 'Morning';
  let b = BULK[id] || {d:0, r:0, pay:0, method:'Cash'};
  let c = S.customers.find(function(x){ return x.id === id; });
  if (!c) return;
  let bill = b.d * S.prices.water;
  S.deliveries.push({id:'TXN-'+Date.now()+'-'+id, date:date, shift:shift, time:new Date().toLocaleTimeString(), cust:id, custName:c.name, delivered:b.d, received:b.r, bill:bill, pay:b.pay, method:b.method});
  c.cur += bill; c.paid += b.pay; c.jars += b.d - b.r;
  S.inventory.full -= b.d; S.inventory.empty += b.r;
  if (b.pay > 0) S.payments.push({id:'PAY-'+Date.now()+'-'+id, cust:id, amt:b.pay, method:b.method, utr:'SINGLE', date:date});
  save(); delete BULK[id];
  openModal('<h3>Single Saved</h3><p>'+c.name+' - Del '+b.d+' Rec '+b.r+' Pay '+fmt(b.pay)+'</p><div style="display:flex;gap:8px"><button style="flex:1;background:#25D366" onclick="closeModal();whatsapp(\''+id+'\')">Share WhatsApp</button><button style="flex:1" onclick="closeModal();render()">OK</button></div>');
  render();
}
function submitBulk() {
  let date = document.getElementById('bdate').value;
  let shift = document.getElementById('bshift').value;
  let list = Object.keys(BULK);
  if (!list.length) { toast('Koi customer select nahi'); return; }
  if (!confirm('Bulk submit karein? ' + list.length)) return;
  let firstId = list[0];
  for (let i=0;i<list.length;i++) {
    let id = list[i];
    let c = S.customers.find(function(x){ return x.id === id; });
    let b = BULK[id] || {d:0, r:0, pay:0, method:'Cash'};
    let bill = b.d * S.prices.water;
    S.deliveries.push({id:'TXN-'+Date.now()+'-'+id, date:date, shift:shift, time:new Date().toLocaleTimeString(), cust:id, custName:c.name, delivered:b.d, received:b.r, bill:bill, pay:b.pay, method:b.method});
    c.cur += bill; c.paid += b.pay; c.jars += b.d - b.r;
    S.inventory.full -= b.d; S.inventory.empty += b.r;
    if (b.pay > 0) S.payments.push({id:'PAY-'+Date.now()+'-'+id, cust:id, amt:b.pay, method:b.method, utr:'BULK', date:date});
  }
  save(); BULK = {};
  openModal('<h3>Bulk Submitted</h3><p>'+date+' - '+shift+' - '+list.length+' customers</p><div style="display:flex;gap:8px"><button style="flex:1;background:#25D366" onclick="closeModal();whatsapp(\''+firstId+'\')">Share WhatsApp</button><button style="flex:1" onclick="closeModal();go(\'past\')">View Past</button></div>');
  render();
}
function addCustPrompt() {
  let n = prompt('Customer naam?');
  if (!n) return;
  let m = prompt('Mobile?') || '0000000000';
  let ad = prompt('Address?') || 'Default Group';
  let past = Number(prompt('Aaj se PEHLE ka Pending Bill kitna hai? (Jaise 1500) - Agar nahi hai toh 0 likho') || 0);
  let jars = Number(prompt('Pehle se Shillak Jar kitne hain?') || 0);
  let curBill = Number(prompt('Aaj ka Bill kitna hai?') || 0);
  S.customers.push({id:'C'+(S.customers.length+1).toString().padStart(3,'0'), name:n, mobile:m, address:ad, group:'Default Group', jars:jars, prev:past, cur:curBill, paid:0, adv:0});
  save(); render(); toast('Customer add ho gaya - Pehle ka Baki ' + past + ' + Aaj ka ' + curBill);
}
function addEmpPrompt() {
  let n = prompt('Employee naam?');
  if (!n) return;
  let m = prompt('Mobile?') || '';
  let r = prompt('Role?') || 'Staff';
  S.employees.push({id:'E'+(S.employees.length+1), name:n, role:r, mobile:m, wallet:0, balanceJars:0});
  save(); render();
}
function singleSubmit() {
  let id = document.getElementById('sCust').value;
  let d = Number(document.getElementById('sDel').value || 0);
  let r = Number(document.getElementById('sRec').value || 0);
  let pay = Number(document.getElementById('sPay').value || 0);
  let c = S.customers.find(function(x){ return x.id === id; });
  let bill = d * S.prices.water;
  S.deliveries.push({id:'TXN-'+Date.now(), date:new Date().toISOString().slice(0,10), shift:'Morning', time:new Date().toLocaleTimeString(), cust:id, custName:c.name, delivered:d, received:r, bill:bill, pay:pay, method:'Cash'});
  c.cur += bill; c.paid += pay; c.jars += d - r;
  save(); toast('Delivery saved'); render();
}
function submitPayment() {
  let id = document.getElementById('payCust').value;
  let amt = Number(document.getElementById('payAmt').value || 0);
  let rec = document.getElementById('recName').value;
  let date = document.getElementById('payDate').value;
  let modeEl = document.querySelector('input[name="pm"]:checked');
  let mode = modeEl ? modeEl.value : 'Cash';
  let c = S.customers.find(function(x){ return x.id === id; });
  c.paid += amt;
  S.payments.push({id:'PAY-'+Date.now(), cust:id, amt:amt, method:mode, utr:'-', date:date});
  save();
  let msg = 'Payment Received\n\nNamaskar ' + c.name + ', paise jama kelyachi mahiti\n\nPaise jama kelyachi tarikh: ' + date + '\nPaise ghenaryache nav: ' + rec + '\nJama rupaye: ' + amt.toFixed(1) + '\nShillak baki rupaye: ' + total(c).toFixed(2) + '\nPaise kase dile: ' + mode.toLowerCase();
  window._wa = {mobile:c.mobile, msg:msg};
  openModal('<h3>Send Message</h3><pre style="white-space:pre-wrap;background:#f5f5f5;padding:12px">' + msg + '</pre><button onclick="openWA()">WhatsApp</button> <button onclick="closeModal()">Close</button>');
}
function addExpense() {
  let it = document.getElementById('eItem').value;
  let amt = Number(document.getElementById('eAmt').value || 0);
  if (!it || !amt) return;
  S.expenses.push({id:'EXP-'+Date.now(), item:it, amt:amt, date:new Date().toISOString().slice(0,10)});
  save(); render();
}
function addStock() {
  let v = Number(document.getElementById('addFull').value || 0);
  S.inventory.full += v; save(); render();
}
function loadIn() { S.inventory.full += 10; save(); render(); toast('Load In'); }
function loadOut() { S.inventory.full -= 10; save(); render(); toast('Load Out'); }
function loadUnload() {
  let f = Number(document.getElementById('lFull').value || 0);
  let e = Number(document.getElementById('lEmpty').value || 0);
  S.inventory.full -= f; S.inventory.empty += e;
  save(); toast('Load sheet saved'); render();
}
function addGroup() {
  let n = document.getElementById('gname').value.trim();
  if (!n) return;
  S.groups.push(n); save(); render();
}
function addProduct() {
  let n = document.getElementById('prName').value.trim();
  let p = Number(document.getElementById('prPrice').value || 0);
  if (!n) return;
  S.products.push({name:n, price:p});
  save(); render();
}
function saveSettings() {
  S.settings.complaint = document.getElementById('setCo
