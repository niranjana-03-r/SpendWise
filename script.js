'use strict';
const $ = id => document.getElementById(id);
const KEY = 'spendwise-transactions';
let transactions = [];
let editing = null;
try { const saved = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(saved)) transactions = saved; } catch { /* Start empty if storage is unavailable. */ }
const money = cents => new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR'}).format(cents / 100);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const totals = items => items.reduce((acc, {type, cents}) => { acc[type] += cents; return acc; }, {income:0, expense:0});
function persist() { try { localStorage.setItem(KEY, JSON.stringify(transactions)); return true; } catch { return false; } }
function resetForm() { editing = null; $('form').reset(); $('date').value = today(); $('error').textContent = ''; $('formTitle').textContent = 'Add transaction'; $('save').textContent = 'Add transaction'; $('cancel').hidden = true; }
function element(tag, text, className) { const el = document.createElement(tag); el.textContent = text; if(className) el.className = className; return el; }
function render() {
  const {income, expense} = totals(transactions);
  $('income').textContent = money(income); $('expense').textContent = money(expense); $('balance').textContent = money(income-expense);
  const filter = $('filter').value;
  const visible = transactions.filter(t => filter === 'all' || t.type === filter).sort((a,b) => b.date.localeCompare(a.date));
  $('transactions').replaceChildren();
  $('status').textContent = visible.length ? `${visible.length} transaction(s)` : 'No transactions here yet. Add one to get started!';
  visible.forEach(t => {
    const li = element('li',''); const details = element('div','');
    details.append(element('strong',t.description),element('small',`${t.category} · ${t.date}`));
    const actions = element('div','','actions');
    const edit = element('button','Edit'); edit.type='button'; edit.addEventListener('click',()=>startEdit(t));
    const del = element('button','Delete'); del.type='button'; del.addEventListener('click',()=>{ if(!confirm(`Delete ${t.description}?`)) return; transactions=transactions.filter(x=>x.id!==t.id); if(editing===t.id) resetForm(); update(); });
    actions.append(edit,del); li.append(details,element('strong',`${t.type==='income'?'+':'−'}${money(t.cents)}`,t.type),actions); $('transactions').append(li);
  });
  const categories = new Map(); transactions.filter(t=>t.type==='expense').forEach(t=>categories.set(t.category,(categories.get(t.category)||0)+t.cents));
  $('chart').replaceChildren(); if(!expense) $('chart').append(element('p','No expenses to display.'));
  categories.forEach((value,name)=>{ const bar=element('div','','bar'); const fill=element('span',''); fill.style.width=`${value/expense*100}%`; bar.append(fill); $('chart').append(element('small',`${name}: ${money(value)} (${Math.round(value/expense*100)}%)`),bar); });
}
function update(){ const saved=persist(); render(); if(!saved) $('status').textContent += ' — Storage unavailable; changes are not saved.'; }
function startEdit(t){ editing=t.id; $('description').value=t.description; $('amount').value=t.cents/100; $('type').value=t.type; $('category').value=t.category; $('date').value=t.date; $('formTitle').textContent='Edit transaction'; $('save').textContent='Save changes'; $('cancel').hidden=false; $('error').textContent=''; $('description').focus(); }
$('form').addEventListener('submit',event=>{
  event.preventDefault();
  const description=$('description').value.trim(), amount=Number($('amount').value), type=$('type').value, category=$('category').value, date=$('date').value;
  const cents=Math.round(amount*100);
  if(!description || !category || !date || !['income','expense'].includes(type)){ $('error').textContent='Please complete all fields.'; return; }
  if(!Number.isFinite(amount)||cents<=0||!Number.isSafeInteger(cents)||!$('amount').validity.valid){ $('error').textContent='Enter a positive amount with at most two decimal places.'; return; }
  const entry={id:editing || (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`),description,cents,type,category,date};
  transactions=editing?transactions.map(t=>t.id===editing?entry:t):[...transactions,entry]; resetForm(); update();
});
$('cancel').addEventListener('click',resetForm); $('filter').addEventListener('change',render);
try { document.body.classList.toggle('dark',localStorage.getItem('spendwise-theme')==='dark'); } catch {}
$('theme').addEventListener('click',()=>{ const dark=document.body.classList.toggle('dark'); try{localStorage.setItem('spendwise-theme',dark?'dark':'light');}catch{} });
// Quote CSV fields and neutralize spreadsheet formulas in user-entered text.
const csvCell = value => { let s=String(value); if(/^[\s]*[=+\-@]/.test(s)) s="'"+s; return '"'+s.replaceAll('"','""')+'"'; };
$('export').addEventListener('click',()=>{ if(!transactions.length){$('status').textContent='Add a transaction before exporting.';return;} const rows=[['Description','Amount (INR)','Type','Category','Date'],...transactions.map(t=>[t.description,(t.cents/100).toFixed(2),t.type,t.category,t.date])]; const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url;a.download='spendwise-transactions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); });
resetForm(); render();
