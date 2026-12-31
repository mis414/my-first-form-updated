/********************************************************
 DRAPESY ERP — FRONTEND
********************************************************/

/* ================= CONFIG ================= */

// 👇 REPLACE with your Apps Script Web App /exec URL
const API_URL = "https://script.google.com/macros/s/AKfycbyuIr_4Didly8TW3I3ehw8D8hZb8piaqWvbJk8atth3/dev";

const IS_API_CONFIGURED = () =>
  typeof API_URL === "string" && /^https:\/\/.+\/exec$/i.test(API_URL.trim());


/* ================= HELPERS ================= */

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad4 = n => String(n).padStart(4, '0');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, PHONE_RE = /^\+?\d{7,15}$/;
const fmtD = d => d.toLocaleDateString('en-IN', {day:'2-digit', month:'short'});
const fmtDT = d => d.toLocaleString('en-IN', {day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'});
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const NOW = new Date();
const ago = (days, h) => { const d = new Date(NOW); d.setDate(d.getDate() - days); if (h != null) d.setHours(h, 15, 0, 0); return d; };
const ahead = mins => new Date(Date.now() + mins * 60000);


/* ================= FORM CONFIG ================= */

const CFG = {
  customerTypes: ['End customer', 'Business owner'],
  leadTypes: ['Incoming', 'Outbound'],
  leadSources: ['Google Profile','Walk-in','Instagram','Facebook','WhatsApp','Website','Customer Referral','Employee Referral','Architect or Interior Designer Referral'],
  employeeSource: 'Employee Referral',
  referralSource: 'Architect or Interior Designer Referral',
  enquiryTypes: ['Query', 'Requirement'],
  queryTypes: ['Design','Product','Pricing','Timeline','Custom design reference'],
  refQuery: 'Custom design reference',
  maxImages: 5
};


/* ================= DEMO DATA (fallback if API not configured) ================= */

const DB = {
  associates: [
    {code:'ASC-0001', name:'Ar. Neha Sharma', company:'Studio Nest', phone:'9820011223', type:'Architect', address:'Bandra West, Mumbai'},
    {code:'ASC-0002', name:'Rohit Verma', company:'Verma Interiors', phone:'9811045566', type:'Interior Designer', address:'Lajpat Nagar, Delhi'},
    {code:'ASC-0003', name:'Priya Iyer', company:'Iyer Design Lab', phone:'9845078899', type:'Interior Designer', address:'Indiranagar, Bengaluru'},
    {code:'ASC-0004', name:'Ar. Karan Malhotra', company:'KM Architects', phone:'9873312244', type:'Architect', address:'Sector 29, Gurugram'},
    {code:'ASC-0005', name:'Sana Qureshi', company:'Loom & Light', phone:'9930045123', type:'Interior Designer', address:'Lower Parel, Mumbai'}
  ],
  // Existing customers / partners, picked by their unique code for outbound leads
  customers: [
    {code:'CUS-0001', name:'Farah Khan', company:'', phone:'9867012345', email:'farah.khan@example.com', type:'End customer', city:'Mumbai'},
    {code:'CUS-0002', name:'Vikram Rao', company:'', phone:'9900112233', email:'', type:'End customer', city:'Bengaluru'},
    {code:'CUS-0003', name:'Nisha Patel', company:'Hotel Seabreeze', phone:'9822012321', email:'nisha.patel@example.com', type:'Business owner', city:'Goa'},
    {code:'CUS-0004', name:'Dr. Amit Shah', company:'Dr. Shah Clinic', phone:'9825098250', email:'amit.shah@example.com', type:'Business owner', city:'Ahmedabad'}
  ],
  employees: [
    {code:'EMP-0001', name:'Pooja Nair', phone:'9833011001', designation:'Sales Executive', department:'Sales'},
    {code:'EMP-0002', name:'Imran Shaikh', phone:'9833011002', designation:'Showroom Manager', department:'Sales'},
    {code:'EMP-0003', name:'Deepak Yadav', phone:'9833011003', designation:'Tailoring Supervisor', department:'Production'},
    {code:'EMP-0004', name:'Kavita Menon', phone:'9833011004', designation:'Accountant', department:'Accounts'}
  ],
  enquiries: [
    {id:'ENQ-1046', at:ago(0,10), name:'Meera Joshi', phone:'9819922110', ctype:'End customer', lead:'Incoming', source:'Instagram', etype:'Query', qtype:'Pricing', details:'Price for motorised blackout blinds, 3 windows', cust:'', emp:'', ref:'', status:'New'},
    {id:'ENQ-1045', at:ago(0,9), name:'Studio Nest', phone:'9820011223', ctype:'Business owner', lead:'Incoming', source:'WhatsApp', etype:'Requirement', qtype:'', details:'Sheer + blackout for 4BHK site at Bandra', cust:'', emp:'', ref:'', status:'Follow-up'},
    {id:'ENQ-1044', at:ago(1,16), name:'Anil Kapoor', phone:'9876501234', ctype:'End customer', lead:'Incoming', source:'Architect or Interior Designer Referral', etype:'Requirement', qtype:'', details:'Living room drapes, linen look', cust:'', emp:'', ref:'ASC-0002', status:'Quoted'},
    {id:'ENQ-1043', at:ago(1,12), name:'Farah Khan', phone:'9867012345', ctype:'End customer', lead:'Outbound', source:'', etype:'Query', qtype:'Timeline', details:'Delivery time for roman blinds', cust:'CUS-0001', emp:'', ref:'', status:'Follow-up'},
    {id:'ENQ-1042', at:ago(2,11), name:'Vikram Rao', phone:'9900112233', ctype:'End customer', lead:'Incoming', source:'Walk-in', etype:'Requirement', qtype:'', details:'Full home curtains, 9 windows', cust:'', emp:'', ref:'', status:'Converted'},
    {id:'ENQ-1041', at:ago(3,15), name:'Loom & Light', phone:'9930045123', ctype:'Business owner', lead:'Incoming', source:'Google Profile', etype:'Query', qtype:'Product', details:'Fabric catalogue for hotel project', cust:'', emp:'', ref:'', status:'Quoted'}
  ],
  orders: [
    {id:'ORD-2207', cust:'Vikram Rao', prod:'Full-home curtains, 9 windows', val:142000, stage:'Stitching', due:ahead(60*24*6)},
    {id:'ORD-2206', cust:'Kapoor Residence', prod:'Motorised blackout blinds', val:84500, stage:'Fabric ordered', due:ahead(60*24*10)},
    {id:'ORD-2205', cust:'Hotel Seabreeze', prod:'Room drapes, 40 rooms', val:960000, stage:'In production', due:ahead(60*24*18)},
    {id:'ORD-2204', cust:'Dr. Shah Clinic', prod:'Roller blinds', val:38200, stage:'Installation', due:ahead(60*24)}
  ],
  alerts: []
};

/* Code look-ups used by the enquiry form. To add another one, add an entry here
   and a matching block in index.html (<id>Acid, <id>List, <id>Note). */
const LOOKUPS = {
  cust: {key: 'custCode', prefix: 'CUS', noun: 'customer', rows: () => DB.customers, info: m => [m.company, m.phone, m.city, m.type]},
  emp:  {key: 'empCode',  prefix: 'EMP', noun: 'employee', rows: () => DB.employees, info: m => [m.designation, m.department, m.phone]},
  ref:  {key: 'refCode',  prefix: 'ASC', noun: 'associate', rows: () => DB.associates, info: m => [m.company, m.phone, m.type, m.address], canAdd: true}
};
const srcText = e => e.source || (e.lead === 'Outbound' ? 'Our follow-up' : '—');

let enqSeq = 1046;
const addAlert = (a) => DB.alerts.push(Object.assign({id: 'AL' + Math.random().toString(36).slice(2, 8), status: 'Scheduled'}, a));
addAlert({at: ahead(45), ch: 'Reminder', to: 'Sales team', msg: 'Call back Studio Nest about Bandra site measurements (ENQ-1045)'});
addAlert({at: ahead(150), ch: 'WhatsApp', to: 'Farah Khan · 9867012345', msg: 'Hi Farah, your roman blinds can be delivered in 7 working days. Shall we book a measurement visit?'});
addAlert({at: ahead(60*20), ch: 'Email', to: 'anil.kapoor@example.com', msg: 'Your Drapesy quotation for living room drapes (ENQ-1044)'});


/* ================= BACKEND ADAPTER =================
   Every method hits the Apps Script Web App via JSONP (GET) or fetch (POST).
   Falls back to in-memory DB when API_URL is not configured. */

const Backend = {

  /* -------- JSONP helper (for GET reads) -------- */
  jsonp(action, params) {
    return new Promise((resolve, reject) => {
      if (!IS_API_CONFIGURED()) return reject(new Error('API not configured'));
      const cb = 'drapesyCb_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
      const script = document.createElement('script');
      let done = false;
      const cleanup = () => {
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      };
      const timeout = setTimeout(() => {
        if (done) return; done = true; cleanup();
        reject(new Error('timeout'));
      }, 10000);
      window[cb] = (data) => {
        if (done) return; done = true; clearTimeout(timeout); cleanup();
        resolve(data);
      };
      const qs = Object.keys(params || {}).map(k => k + '=' + encodeURIComponent(params[k])).join('&');
      script.src = API_URL.trim() + '?action=' + encodeURIComponent(action) +
                   (qs ? '&' + qs : '') + '&callback=' + encodeURIComponent(cb);
      script.onerror = () => { if (done) return; done = true; clearTimeout(timeout); cleanup(); reject(new Error('script error')); };
      document.body.appendChild(script);
    });
  },

  /* -------- POST helper (for writes) -------- */
  async post(action, payload) {
    if (!IS_API_CONFIGURED()) throw new Error('API not configured');
    const body = JSON.stringify(Object.assign({action}, payload || {}));
    await fetch(API_URL.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {'Content-Type': 'text/plain;charset=utf-8'},
      body
    });
    // no-cors: response is opaque, assume success
    return {ok: true};
  },

  /* -------- Code look-ups -------- */
  search(target, text) {
    const words = String(text || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    return LOOKUPS[target].rows().filter(r => {
      const hay = Object.values(r).join(' ').toLowerCase();
      return words.every(w => hay.includes(w));
    });
  },
  byCode(target, code) {
    code = String(code || '').trim().toUpperCase();
    return LOOKUPS[target].rows().find(r => r.code === code) || null;
  },

  addAssociate(a) {
    const code = 'ASC-' + pad4(DB.associates.length + 1);
    const m = {code, name: a.name, company: a.company, phone: a.phone, type: a.type, address: ''};
    DB.associates.push(m);
    // fire-and-forget POST to backend if configured
    if (IS_API_CONFIGURED()) this.post('addAssociate', m).catch(() => {});
    return m;
  },

  /* -------- Enquiry submit -------- */
  submitEnquiry(p) {
    const id = 'ENQ-' + (++enqSeq);
    const q = [];
    const first = p.name.split(' ')[0];
    q.push({at: ahead(2), ch: 'WhatsApp', to: p.name + ' · ' + p.phone, msg: `Hi ${first}, ${p.leadType === 'Outbound' ? 'thank you for your interest in' : 'thank you for contacting'} Drapesy! Your enquiry ${id} is registered. Our design team will call you shortly.`});
    if (p.email) q.push({at: ahead(5), ch: 'Email', to: p.email, msg: `Drapesy enquiry ${id}: confirmation and what happens next`});
    if (p.referralAssociateCode) {
      const a = this.byCode('ref', p.referralAssociateCode);
      q.push({at: ahead(10), ch: 'WhatsApp', to: a.name + ' · ' + a.phone, msg: `Thank you for referring ${p.name} to Drapesy. We've registered it as ${id} and will keep you posted.`});
    }
    const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(10, 30, 0, 0);
    q.push({at: t, ch: 'Reminder', to: 'Sales team', msg: `Follow up with ${p.name} (${p.phone}) on ${id}: ${p.enquiryType}${p.queryType ? ' · ' + p.queryType : ''}`});

    // Update local state immediately for UX
    DB.enquiries.unshift({
      id, at: new Date(), name: p.name, phone: p.phone, email: p.email,
      ctype: p.customerType, lead: p.leadType, source: p.source,
      etype: p.enquiryType, qtype: p.queryType || '', details: p.details,
      cust: p.customerCode || '', emp: p.employeeCode || '', ref: p.referralAssociateCode || '',
      status: 'New', images: (p.images || []).length
    });
    q.forEach(addAlert);

    // Fire-and-forget POST to real backend
    if (IS_API_CONFIGURED()) {
      const payload = Object.assign({}, p, {
        images: (p.images || []).map(im => ({name: im.name, data: im.data}))
      });
      this.post('submitEnquiry', payload).catch(() => {});
    }

    return {ok: true, enquiryId: id, alerts: q};
  }
};


/* ================= NAVIGATION + VIEWS ================= */

let curView = 'dashboard';

function go(v, mod) {
  curView = v;
  document.querySelectorAll('.view').forEach(s => s.hidden = s.id !== 'v-' + v);
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.go === v && (!mod || b.dataset.mod === mod)));
  if (v === 'soon') $('soonT').textContent = (mod || 'Module') + ' module';
  renderAll();
  window.scrollTo({top: 0, behavior: 'smooth'});
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (b) { go(b.dataset.go, b.dataset.mod); closeAsstMobile(); }
});

const statusPill = s => `<span class="pill ${s === 'New' ? 'p-new' : s === 'Follow-up' ? 'p-fu' : s === 'Converted' ? 'p-ok' : 'p-q'}">${esc(s)}</span>`;
const chIc = c => c === 'WhatsApp' ? '<span class="ch-ic ic-wa">WA</span>' : c === 'Email' ? '<span class="ch-ic ic-em">@</span>' : '<span class="ch-ic ic-rm">⏰</span>';
const pending = () => DB.alerts.filter(a => a.status === 'Scheduled').sort((a, b) => a.at - b.at);
let flashId = null;

function renderAll() {
  $('cntEnq').textContent = DB.enquiries.length;
  $('cntAl').textContent = pending().length;
  $('today').textContent = NOW.toLocaleDateString('en-IN', {weekday: 'long', day: 'numeric', month: 'long'});
  const today = DB.enquiries.filter(e => sameDay(e.at, new Date())).length;
  const open = DB.enquiries.filter(e => e.status === 'New' || e.status === 'Follow-up').length;
  $('kpis').innerHTML = [
    ['hl', today, "Enquiries today"], ['', open, 'Open enquiries'], ['', pending().length, 'Alerts queued'], ['', DB.orders.length, 'Orders in progress']
  ].map(k => `<div class="kpi ${k[0]}"><b>${k[1]}</b><span>${k[2]}</span></div>`).join('');
  $('dashRecent').innerHTML = DB.enquiries.slice(0, 5).map(e => `<div class="row"><div class="grow"><b>${esc(e.name)}</b><small>${esc(e.id)} · ${esc(e.etype)}${e.qtype ? ' · ' + esc(e.qtype) : ''} · ${esc(srcText(e))}</small></div>${statusPill(e.status)}</div>`).join('');
  $('dashAlerts').innerHTML = pending().slice(0, 4).map(a => `<div class="row">${chIc(a.ch)}<div class="grow">${esc(a.msg.length > 70 ? a.msg.slice(0, 70) + '…' : a.msg)}<small>${esc(a.to)} · ${fmtDT(a.at)}</small></div></div>`).join('') || '<p class="note">Nothing queued.</p>';
  $('enqBody').innerHTML = DB.enquiries.map(e => `<tr class="${e.id === flashId ? 'flashrow' : ''}"><td><b>${esc(e.id)}</b><small>${fmtDT(e.at)}</small></td><td>${esc(e.name)}<small>${esc(e.phone)} · ${esc(e.ctype)}</small></td><td>${esc(e.lead)}<small>${esc(srcText(e))}</small></td><td>${esc(e.etype)}${e.qtype ? '<small>' + esc(e.qtype) + '</small>' : ''}</td><td>${esc(e.cust || e.emp || e.ref || '—')}</td><td>${statusPill(e.status)}</td></tr>`).join('');
  $('ascBody').innerHTML = DB.associates.map(a => `<tr><td><b>${esc(a.code)}</b></td><td>${esc(a.name)}</td><td>${esc(a.company)}</td><td>${esc(a.phone)}</td><td>${a.type ? esc(a.type) : '<span class="pill p-fu">Details pending</span>'}</td><td>${DB.enquiries.filter(e => e.ref === a.code).length}</td></tr>`).join('');
  $('alBody').innerHTML = DB.alerts.slice().sort((a, b) => a.at - b.at).map(a => `<tr><td>${fmtDT(a.at)}</td><td>${chIc(a.ch)}</td><td>${esc(a.to)}</td><td>${esc(a.msg)}</td><td><span class="pill ${a.status === 'Sent' ? 'p-ok' : 'p-fu'}">${a.status}</span></td><td>${a.status === 'Scheduled' ? `<button class="mini" data-send="${a.id}">Send now</button>` : ''}</td></tr>`).join('');
  $('ordBody').innerHTML = DB.orders.map(o => `<tr><td><b>${esc(o.id)}</b></td><td>${esc(o.cust)}</td><td>${esc(o.prod)}</td><td>₹${o.val.toLocaleString('en-IN')}</td><td><span class="pill p-new">${esc(o.stage)}</span></td><td>${fmtD(o.due)}</td></tr>`).join('');
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-send]');
  if (!b) return;
  const a = DB.alerts.find(x => x.id === b.dataset.send);
  if (a) { a.status = 'Sent'; toast(`Simulated ${a.ch} sent to ${a.to.split(' · ')[0]}`); renderAll(); }
});

$('sendAll').onclick = () => { const n = sendDue(); toast(n ? `${n} alerts sent (simulated)` : 'Nothing queued'); };
function sendDue() { const p = pending(); p.forEach(a => a.status = 'Sent'); renderAll(); return p.length; }

let toastT;
function toast(m) { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2800); }

const TRIES = ['New enquiry daalo', 'Register a new enquiry', 'Aaj kitni enquiries aayi?', 'Show pending follow-ups', 'Status of ENQ 1045', 'Open orders'];
$('tries').innerHTML = TRIES.map(t => `<button type="button" data-try="${esc(t)}">“${esc(t)}”</button>`).join('');
$('tries').addEventListener('click', e => {
  const b = e.target.closest('[data-try]');
  if (b) { openAsstMobile(); userSaid(b.dataset.try, false); }
});


/* ================= ENQUIRY FORM ================= */

let images = [];

function radios(boxId, name, list, cls) {
  $(boxId).innerHTML = list.map(v => `<label class="chip ${cls ? cls(v) : ''}"><input type="radio" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('');
}
radios('ctypeBox', 'ctype', CFG.customerTypes);
radios('leadBox', 'lead', CFG.leadTypes, v => v.toLowerCase());
radios('etypeBox', 'etype', CFG.enquiryTypes);
radios('qtypeBox', 'qtype', CFG.queryTypes);
$('source').innerHTML = '<option value="">Select</option>' + CFG.leadSources.map(v => `<option>${esc(v)}</option>`).join('');
$('imgNote').textContent = 'Up to ' + CFG.maxImages + ' images';

const val = name => { const r = document.querySelector(`input[name="${name}"]:checked`); return r ? r.value : ''; };

// Shows only the questions that apply to the answers given so far
function refresh() {
  const lead = val('lead'), incoming = lead === 'Incoming', et = val('etype'), src = $('source').value;
  $('custCard').hidden = $('enqCard').hidden = !lead;
  $('outBox').hidden = lead !== 'Outbound';
  $('inBox').hidden = !incoming;
  $('custH').textContent = incoming ? 'Customer and source' : 'Customer';
  $('custSub').textContent = incoming ? 'Who is enquiring and how they found us' : 'Pick the existing customer by their unique code';
  $('empBox').hidden = src !== CFG.employeeSource;
  $('refAssocBox').hidden = src !== CFG.referralSource;
  $('qtypeWrap').hidden = et !== 'Query';
  $('detailsWrap').hidden = !et;
  $('detailsL').innerHTML = (et === 'Requirement' ? 'Requirement details' : 'Query details (remark)') + ' <b>*</b>';
  $('details').placeholder = et === 'Requirement' ? 'Describe what the customer needs' : "Write the customer's question";
  $('refWrap').hidden = !(et === 'Query' && val('qtype') === CFG.refQuery);
}

document.addEventListener('change', e => {
  if (!e.target.closest('#v-new')) return;
  if (['lead', 'ctype', 'etype', 'qtype'].includes(e.target.name) || e.target.id === 'source') refresh();
  clearBad(e.target);
  if (e.isTrusted) manualEdit();
});
document.addEventListener('input', e => clearBad(e.target));
function clearBad(el) { if (!el || !el.classList) return; el.classList.remove('bad'); const b = el.closest && el.closest('.bad-box'); if (b) b.classList.remove('bad-box'); }
function note(t, text) { const n = $(t + 'Note'); n.textContent = text; n.hidden = !text; }

function compress(file) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const sc = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', .78));
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

$('file').onchange = async e => {
  const files = Array.from(e.target.files); e.target.value = ''; let skipped = 0;
  for (const f of files) {
    if (images.length >= CFG.maxImages) { $('imgNote').textContent = 'Maximum ' + CFG.maxImages + ' images allowed.'; break; }
    if (!f.type.startsWith('image/')) { skipped++; continue; }
    const d = await compress(f); if (d) images.push({data: d, name: f.name}); else skipped++;
  }
  if (skipped) $('imgNote').textContent = skipped + ' file(s) could not be read. Use JPG or PNG pictures.';
  renderThumbs(); imagesChanged();
};

function renderThumbs() {
  $('thumbs').innerHTML = images.map((im, i) => `<div class="th"><img src="${im.data}" alt="Reference ${i + 1}"><button type="button" class="rm" data-rm="${i}" aria-label="Remove image">×</button></div>`).join('');
  $('dropTxt').textContent = images.length ? 'Add more images' : 'Tap to take a photo or choose images';
  if (images.length) $('refWrap').classList.remove('bad-box');
}
$('thumbs').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { images.splice(+b.dataset.rm, 1); renderThumbs(); } };

function collect() {
  const errs = [], need = (el, ok, msg, k) => { if (!ok) errs.push({el, msg, k}); };
  const p = {};
  const needCode = t => {
    const el = $(t + 'Acid'), L = LOOKUPS[t], m = Backend.byCode(t, el.value);
    const noun = L.noun[0].toUpperCase() + L.noun.slice(1);
    need(el, m, el.value.trim() ? `${noun} code is not in the list. Please select a correct code` : `${noun} code is required`, L.key);
    return m;
  };
  p.leadType = val('lead'); need($('leadBox'), p.leadType, 'Choose incoming or outbound lead', 'lead');
  if (!p.leadType) return {p, errs};

  if (p.leadType === 'Outbound') {
    const c = needCode('cust');
    if (c) Object.assign(p, {customerCode: c.code, name: c.name, phone: c.phone, email: c.email, customerType: c.type, source: ''});
  } else {
    p.name = $('cName').value.trim(); need($('cName'), p.name, 'Customer name is required', 'name');
    p.phone = $('cPhone').value.replace(/[\s\-()]/g, '');
    need($('cPhone'), PHONE_RE.test(p.phone), p.phone ? 'Customer number is not valid (7 to 15 digits)' : 'Customer number is required', 'phone');
    p.email = $('cEmail').value.trim();
    need($('cEmail'), !p.email || EMAIL_RE.test(p.email), 'Customer email is not valid', 'email');
    p.customerType = val('ctype'); need($('ctypeBox'), p.customerType, 'Choose end customer or business owner', 'ctype');
    p.source = $('source').value; need($('source'), p.source, 'Choose the source of the lead', 'source');
    if (p.source === CFG.employeeSource) p.employeeCode = (needCode('emp') || {}).code;
    if (p.source === CFG.referralSource) p.referralAssociateCode = (needCode('ref') || {}).code;
  }

  p.enquiryType = val('etype'); need($('etypeBox'), p.enquiryType, 'Choose the type of enquiry', 'etype');
  if (p.enquiryType === 'Query') { p.queryType = val('qtype'); need($('qtypeBox'), p.queryType, 'Select the query type', 'qtype'); }
  if (p.enquiryType) {
    p.details = $('details').value.trim();
    need($('details'), p.details, p.enquiryType === 'Query' ? 'Enter the query details' : 'Enter the requirement details', 'details');
  }
  if (p.enquiryType === 'Query' && p.queryType === CFG.refQuery) {
    need($('refWrap'), images.length, 'Add at least one design photo', 'images');
    p.images = images;
  }
  return {p, errs};
}

function showErrors(errs, scroll) {
  const b = $('errBox');
  b.innerHTML = '<b>Please fix these before registering:</b><ul>' + errs.map(e => `<li>${esc(e.msg)}</li>`).join('') + '</ul>';
  b.hidden = false;
  errs.forEach(e => e.el && e.el.classList.add(/^(INPUT|SELECT|TEXTAREA)$/.test(e.el.tagName) ? 'bad' : 'bad-box'));
  if (scroll) errs[0].el.scrollIntoView({behavior: 'smooth', block: 'center'});
}

function submitForm(byVoice) {
  const {p, errs} = collect();
  if (errs.length) { showErrors(errs, !byVoice); return {ok: false, errs}; }
  $('errBox').hidden = true;
  const res = Backend.submitEnquiry(p);
  showDone(res, p); return Object.assign(res, {p});
}

$('submit').onclick = () => {
  const r = submitForm(false);
  if (r.ok) { addMsg('sys', `✓ ${r.enquiryId} registered from the form`); if (A.flow) endFlow(); }
};

function showDone(res, p) {
  $('formView').hidden = true; $('doneView').hidden = false;
  $('doneId').textContent = res.enquiryId;
  const rows = [['Customer', p.name], ['Number', p.phone], ['Customer type', p.customerType]];
  if (p.customerCode) rows.unshift(['Customer code', p.customerCode]);
  rows.push(['Lead', p.leadType + (p.source ? ' · ' + p.source : '')]);
  if (p.employeeCode) rows.push(['Referring employee', p.employeeCode]);
  if (p.referralAssociateCode) rows.push(['Referral associate', p.referralAssociateCode]);
  rows.push(['Enquiry', p.enquiryType + (p.queryType ? ' · ' + p.queryType : '')]);
  if (p.images && p.images.length) rows.push(['Design photos', p.images.length]);
  $('doneSum').innerHTML = rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('');
  $('doneQ').innerHTML = 'Queued automatically:<br>' + res.alerts.map(a => '• ' + esc(a.ch) + ' → ' + esc(a.to.split(' · ')[0]) + ', ' + fmtDT(a.at)).join('<br>');
  flashId = res.enquiryId; renderAll();
  window.scrollTo({top: 0, behavior: 'smooth'});
}

function resetForm() {
  document.querySelectorAll('#formView input[type=text],#formView input[type=tel],#formView input[type=email],#formView textarea').forEach(el => { el.value = ''; el.classList.remove('bad'); });
  document.querySelectorAll('#formView input[type=radio]').forEach(r => r.checked = false);
  $('source').value = ''; $('source').classList.remove('bad');
  document.querySelectorAll('.bad-box').forEach(el => el.classList.remove('bad-box'));
  images = []; renderThumbs(); Object.keys(LOOKUPS).forEach(t => { note(t, ''); closeList(t); }); $('errBox').hidden = true;
  refresh(); $('doneView').hidden = true; $('formView').hidden = false;
}
$('again').onclick = () => { resetForm(); window.scrollTo({top: 0, behavior: 'smooth'}); };
const formHasData = () => !$('formView').hidden && (val('lead') || $('cName').value || $('cPhone').value || val('ctype') || $('source').value || val('etype'));


/* ================= SEARCHABLE CODE DROPDOWNS ================= */

const combo = {};   // target -> {matches, active}

function openList(t) {
  const L = LOOKUPS[t], q = $(t + 'Acid').value;
  // once a code is selected, show the full list again so it can be changed
  const matches = Backend.search(t, Backend.byCode(t, q) ? '' : q);
  combo[t] = {matches, active: -1};
  $(t + 'List').innerHTML =
    (matches.map((m, i) => `<div class="assoc-item" role="option" id="${t}Opt${i}" data-i="${i}"><b>${esc(m.code)} · ${esc(m.name)}</b><small>${esc(L.info(m).filter(Boolean).join(' · '))}</small></div>`).join('')
      || `<div class="empty">No ${L.noun} found. Check the spelling${L.canAdd ? ' or create a new code' : ' or try another detail'}.</div>`)
    + (L.canAdd ? `<div class="assoc-item addnew" role="option" id="${t}Opt${matches.length}" data-i="${matches.length}"><b>+ Not in the list? Create new ${L.noun} code</b></div>` : '');
  $(t + 'List').hidden = false;
  $(t + 'Acid').setAttribute('aria-expanded', 'true');
  $(t + 'Acid').removeAttribute('aria-activedescendant');
}
function closeList(t) {
  $(t + 'List').hidden = true;
  $(t + 'Acid').setAttribute('aria-expanded', 'false');
  $(t + 'Acid').removeAttribute('aria-activedescendant');
}
function chooseOption(t, i) {
  const m = combo[t].matches[i];
  closeList(t);
  if (m) applyCode(t, m); else openModal(t);
}

Object.keys(LOOKUPS).forEach(t => {
  const inp = $(t + 'Acid'), list = $(t + 'List');
  inp.addEventListener('focus', () => openList(t));
  inp.addEventListener('click', () => { if (list.hidden) openList(t); });
  inp.addEventListener('input', () => {
    const m = Backend.byCode(t, inp.value);
    if (m) showCodeNote(t, m); else note(t, '');
    openList(t);
  });
  inp.addEventListener('blur', () => {
    closeList(t);
    const m = Backend.byCode(t, inp.value); if (m) inp.value = m.code;
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') return closeList(t);
    if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
    e.preventDefault();
    if (list.hidden) return openList(t);
    const opts = list.querySelectorAll('[data-i]'), c = combo[t];
    if (e.key === 'Enter') {
      if (c.active >= 0) chooseOption(t, c.active);
      else if (c.matches.length === 1) chooseOption(t, 0);
      return;
    }
    if (!opts.length) return;
    c.active = e.key === 'ArrowDown' ? (c.active + 1) % opts.length : (c.active <= 0 ? opts.length : c.active) - 1;
    opts.forEach((o, i) => { o.classList.toggle('on', i === c.active); o.setAttribute('aria-selected', i === c.active); });
    opts[c.active].scrollIntoView({block: 'nearest'});
    inp.setAttribute('aria-activedescendant', opts[c.active].id);
  });
  list.addEventListener('mousedown', e => e.preventDefault());   // keep focus in the input while choosing
  list.addEventListener('click', e => { const o = e.target.closest('[data-i]'); if (o) chooseOption(t, +o.dataset.i); });
});

function showCodeNote(t, m) { note(t, '✓ ' + [m.name].concat(LOOKUPS[t].info(m)).filter(Boolean).join(' · ')); }
function setCode(t, m) {
  $(t + 'Acid').value = m.code; clearBad($(t + 'Acid'));
  showCodeNote(t, m); flash(LOOKUPS[t].key);
}
function applyCode(t, m) {
  setCode(t, m);
  if (A.flow && A.key === LOOKUPS[t].key) advance(`Got it, ${m.code}, ${m.name}.`);
}


/* ================= NEW ASSOCIATE MODAL ================= */

let currentTarget = null;

function openModal(target) {
  currentTarget = target;
  const typed = target ? $(target + 'Acid').value.trim() : '';
  ['aName', 'aComp', 'aPhone', 'aType'].forEach(i => $(i).value = '');
  if (/^[^\d]+$/.test(typed)) $('aName').value = title(typed);   // carry over the name that was searched
  $('aErr').hidden = true; $('assocModal').hidden = false;
  setTimeout(() => $('aName').focus(), 60);
}
function closeModal() { $('assocModal').hidden = true; currentTarget = null; }
$('refAddBtn').onclick = () => openModal('ref');
$('addAssocTop').onclick = () => openModal(null);
$('assocClose').onclick = closeModal;
$('assocModal').addEventListener('click', e => { if (e.target.id === 'assocModal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('assocModal').hidden) closeModal(); });
$('aSave').onclick = () => {
  const name = $('aName').value.trim(), company = $('aComp').value.trim(), phone = $('aPhone').value.replace(/[\s\-()]/g, '');
  const dup = DB.associates.find(a => a.phone === phone);
  const err = !name ? 'Associate name is required.' : !PHONE_RE.test(phone) ? 'Enter a valid associate number (7 to 15 digits).'
    : !company ? 'Company name is required.' : dup ? `This number already belongs to ${dup.code}, ${dup.name}.` : '';
  $('aErr').textContent = err; $('aErr').hidden = !err;
  if (err) return;
  const m = Backend.addAssociate({name, company, phone, type: $('aType').value}), target = currentTarget;
  toast('Associate ' + m.code + ' created'); renderAll(); closeModal();
  if (target) applyCode(target, m);
};


/* ================= ASSISTANT ENGINE ================= */

const A = {flow: null, key: null, sub: null, emailAsked: false, demo: false, lastVoice: false};
const norm = t => t.toLowerCase().replace(/[“”"’]/g, "'").replace(/[.?!,]+/g, ' ').replace(/\s+/g, ' ').trim();
const isYes = t => /^(yes|yeah|yep|ya|yup|haan|han|haa|ha|ji|haanji|ok|okay|sure|confirm|correct|right|sahi|theek|thik|register|submit|save|go ahead|done|kar do|karo|please do)\b/.test(norm(t));
const isNo = t => /^(no|nope|nahi|nahin|na|nah|wrong|galat|not)\b/.test(norm(t));
const title = s => s.replace(/\b([a-z])/g, c => c.toUpperCase());

const NUMW = {zero:0,oh:0,o:0,shunya:0,one:1,ek:1,two:2,to:2,too:2,do:2,three:3,teen:3,tree:3,four:4,for:4,char:4,chaar:4,five:5,paanch:5,panch:5,six:6,chhe:6,che:6,seven:7,saat:7,eight:8,aath:8,nine:9,nau:9,nain:9};
function wordsToDigits(t) {
  const toks = t.toLowerCase().replace(/[^a-z0-9+ ]/g, ' ').split(/\s+/).filter(Boolean);
  let out = '', mult = 1;
  for (const w of toks) {
    if (w === 'double') { mult = 2; continue; }
    if (w === 'triple') { mult = 3; continue; }
    if (/^\+?\d+$/.test(w)) { out += mult > 1 ? w.replace('+', '')[0].repeat(mult - 1) + w : w; mult = 1; continue; }
    if (w in NUMW) { out += String(NUMW[w]).repeat(mult); mult = 1; }
  }
  return out;
}

function flash(k) {
  const el = document.querySelector(`#formView [data-k="${k}"]`); if (!el) return;
  el.classList.remove('justfilled'); void el.offsetWidth; el.classList.add('justfilled');
  setTimeout(() => el.classList.remove('justfilled'), 1400);
}
function markAsking(k) {
  document.querySelectorAll('#formView .asking').forEach(e => e.classList.remove('asking'));
  const el = k && document.querySelector(`#formView [data-k="${k}"]`);
  if (el) { el.classList.add('asking'); el.scrollIntoView({behavior: 'smooth', block: 'center'}); }
}
const setVal = (id, v, k) => { $(id).value = v; clearBad($(id)); refresh(); flash(k); };
const setRadio = (name, v, k) => {
  const r = document.querySelector(`input[name="${name}"][value="${CSS.escape(v)}"]`);
  if (r) { r.checked = true; clearBad(r); r.closest('.bad-box') && r.closest('.bad-box').classList.remove('bad-box'); }
  refresh(); flash(k);
};

function codeLookup(t, target) {
  const tl = norm(t), L = LOOKUPS[target], pre = L.prefix.toLowerCase();
  const addChip = L.canAdd ? ['Add new associate'] : [], orAdd = L.canAdd ? ', or “add new associate”' : '';
  if (A.sub && A.sub.type === 'pick') {
    const ms = A.sub.matches;
    if (ms.length === 1 && isYes(t)) { setCode(target, ms[0]); return {ok: true, ack: `Using ${ms[0].code}, ${ms[0].name}.`}; }
    const ord = {first: 1, '1': 1, one: 1, ek: 1, second: 2, '2': 2, two: 2, third: 3, '3': 3, three: 3, fourth: 4, '4': 4, four: 4}[tl.split(' ').find(w => /^(first|second|third|fourth|[1-4]|one|two|three|four|ek)$/.test(w))];
    if (ms.length > 1 && ord && ms[ord - 1]) { setCode(target, ms[ord - 1]); return {ok: true, ack: `Using ${ms[ord - 1].code}, ${ms[ord - 1].name}.`}; }
    const chosen = ms.find(m => tl.includes(m.code.toLowerCase()));
    if (chosen) { setCode(target, chosen); return {ok: true, ack: `Using ${chosen.code}.`}; }
    if (isNo(t)) { A.sub = null; return {ok: false, msg: `Okay. Say another name or the ${L.noun} code${orAdd}.`, chips: addChip}; }
  }
  if (L.canAdd && /\b(add|new|create|naya|nayi|banao)\b/.test(tl)) {
    openModal(target); A.sub = {type: 'waitAdd'};
    return {pending: true, msg: "I've opened the add-associate form. Save the new associate and I'll pick up the code automatically."};
  }
  let digits = '';
  const m1 = tl.match(new RegExp(pre + '[\\s-]*(\\d{1,4})'));
  if (m1) digits = m1[1];
  else {
    const toks = tl.split(' ').filter(w => ![pre, ...pre, 'ask', 'code', 'is', 'the', 'number', 'hai', L.noun].includes(w));
    if (toks.length && toks.every(w => /^\d+$/.test(w) || w in NUMW || w === 'double' || w === 'triple')) digits = wordsToDigits(toks.join(' '));
  }
  if (digits && digits.length <= 4) {
    const code = L.prefix + '-' + pad4(digits), f = Backend.byCode(target, code);
    if (f) { setCode(target, f); return {ok: true, ack: `${code}, ${f.name}.`}; }
    return {ok: false, msg: `Code not correct: ${code} is not in the ${L.noun} list. Say the code again, or a name to search.`};
  }
  const term = tl.replace(/\b(search|find|dhundo|dhoondo|look ?up|for|associate|customer|employee|naam|name|is|hai|ka|ki|the|architect|designer|interior|ar)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!term) return {ok: false, msg: `Say the ${L.noun} code or a name to search${orAdd}.`};
  const ms = Backend.search(target, term).slice(0, 4);
  if (!ms.length) return {ok: false, msg: `No ${L.noun} found for “${term}”. Try another name or the code${orAdd}.`, chips: addChip};
  A.sub = {type: 'pick', matches: ms};
  if (ms.length === 1) return {pending: true, msg: `I found ${ms[0].code}, ${ms[0].name}${ms[0].company ? ' of ' + ms[0].company : ''}. Use this one?`, chips: ['Yes', 'No']};
  return {pending: true, msg: 'I found these:\n' + ms.map((m, i) => `${i + 1}. ${m.code} · ${m.name}${L.info(m)[0] ? ' (' + L.info(m)[0] + ')' : ''}`).join('\n') + '\nWhich one?', chips: ms.map(m => m.code)};
}

const isIn = () => val('lead') === 'Incoming';

const STEPS = [
  {key: 'lead', ask: () => 'First, is this an incoming lead or an outbound lead?', chips: () => CFG.leadTypes,
    handle(t) {
      const tl = norm(t); let v = '';
      if (/out|outgoing|we called|humne|cold|outreach/.test(tl)) v = 'Outbound';
      else if (/in|incoming|inbound|aaya|aayi|came|called us|unhone|walked/.test(tl)) v = 'Incoming';
      if (!v) return {ok: false, msg: 'Please say “incoming” or “outbound”.'};
      setRadio('lead', v, 'lead'); return {ok: true, ack: v + '.'};
    }},
  {key: 'custCode', when: () => val('lead') === 'Outbound',
    ask: () => 'Which customer is it? Say their name, number or customer code.',
    handle: t => codeLookup(t, 'cust')},
  {key: 'name', when: isIn, ask: () => "What is the customer's name?",
    handle(t) {
      let v = t.trim().replace(/[.?!]+$/, '');
      for (let i = 0; i < 4; i++) v = v.replace(/^(ok|okay|so|the|customer'?s?|name|naam|is|hai|its|it's|uska|unka)\b[\s,:]*/i, '');
      v = v.replace(/\s+(hai|he|h)$/i, '').trim();
      if (v.length < 2) return {ok: false, msg: "I didn't catch the name. Please say the customer's name."};
      v = title(v.toLowerCase()); setVal('cName', v, 'name'); return {ok: true, ack: `Got it, ${v}.`};
    }},
  {key: 'phone', when: isIn, ask: () => "What's the customer's mobile number?",
    handle(t) {
      let p = wordsToDigits(t);
      if (/^91\d{10}$/.test(p)) p = '+' + p;
      if (!PHONE_RE.test(p)) return {ok: false, msg: `That doesn't look like a valid number${p ? ' (I heard ' + p + ')' : ''}. Please say the 7 to 15 digit mobile number.`};
      setVal('cPhone', p, 'phone'); return {ok: true, ack: `Number noted: ${p.split('').join(' ')}.`};
    }},
  {key: 'email', when: isIn, ask: () => "Customer's email? It's optional, say “skip” if you don't have it.", chips: () => ['Skip'],
    handle(t) {
      const tl = norm(t);
      if (/^(skip|no|nahi|nahin|none|na|not available|pata nahi|later|nothing)\b/.test(tl)) { A.emailAsked = true; return {ok: true, ack: 'Skipping email.'}; }
      let e = (' ' + t.toLowerCase() + ' ').replace(/ at the rate (of )?/g, '@').replace(/ at /g, '@').replace(/ dot /g, '.').replace(/ underscore /g, '_').replace(/ (dash|hyphen) /g, '-').replace(/\s+/g, '').replace(/^email(id)?(is)?/, '');
      e = e.replace(/[.,]+$/, '');
      if (!EMAIL_RE.test(e) || e.length > 120) return {ok: false, msg: `“${e}” isn't a valid email. Say it like “rahul dot mehta at gmail dot com”, or say skip.`, chips: ['Skip']};
      A.emailAsked = true; setVal('cEmail', e, 'email'); return {ok: true, ack: `Email ${e}.`};
    }},
  {key: 'ctype', when: isIn, ask: () => 'Is this an end customer, or a business owner looking for products for a project?', chips: () => CFG.customerTypes,
    handle(t) {
      const tl = norm(t); let v = '';
      if (/business|b2b|owner|project|architect|designer|firm|company|dealer|trade|studio/.test(tl)) v = 'Business owner';
      else if (/end|consumer|customer|individual|retail|personal|ghar|home|normal|direct/.test(tl)) v = 'End customer';
      if (!v) return {ok: false, msg: 'Please say “end customer” or “business owner”.'};
      setRadio('ctype', v, 'ctype'); return {ok: true, ack: v + '.'};
    }},
  {key: 'source', when: isIn, ask: () => 'Where did the lead come from? For example Google, walk-in, Instagram, WhatsApp, website or a referral.', chips: () => CFG.leadSources,
    handle(t) {
      const tl = norm(t), wasWhich = A.sub && A.sub.type === 'refWhich'; let v = '';
      A.sub = null;
      if (/architect|designer|interior/.test(tl)) v = CFG.referralSource;
      else if (/employee|staff|team member|colleague/.test(tl)) v = 'Employee Referral';
      else if (/customer|client|friend|word of mouth/.test(tl) && (wasWhich || /refer/.test(tl))) v = 'Customer Referral';
      else if (/refer/.test(tl)) { A.sub = {type: 'refWhich'}; return {pending: true, msg: 'Which kind of referral: customer, employee, or architect / interior designer?', chips: ['Customer Referral', 'Employee Referral', CFG.referralSource]}; }
      else if (/google|gmb|maps/.test(tl)) v = 'Google Profile';
      else if (/walk|showroom|store|visit|dukaan|shop/.test(tl)) v = 'Walk-in';
      else if (/insta/.test(tl)) v = 'Instagram';
      else if (/facebook|\bfb\b|meta/.test(tl)) v = 'Facebook';
      else if (/whats ?app/.test(tl)) v = 'WhatsApp';
      else if (/web|site|online/.test(tl)) v = 'Website';
      if (!v) return {ok: false, msg: "I couldn't match that source. Pick one below or say it again."};
      $('source').value = v; refresh(); clearBad($('source')); flash('source'); return {ok: true, ack: `Source: ${v}.`};
    }},
  {key: 'empCode', when: () => isIn() && $('source').value === CFG.employeeSource,
    ask: () => 'Which employee referred this lead? Say their name, department or employee code.',
    handle: t => codeLookup(t, 'emp')},
  {key: 'refCode', when: () => isIn() && $('source').value === CFG.referralSource,
    ask: () => 'Who referred this lead? Say the architect or designer’s name or associate code.', chips: () => ['Add new associate'],
    handle: t => codeLookup(t, 'ref')},
  {key: 'etype', ask: () => 'Is this a query or a requirement?', chips: () => CFG.enquiryTypes,
    handle(t) {
      const tl = norm(t); let v = '';
      if (/requirement|require|need|chahiye|order|buy|purchase|want/.test(tl)) v = 'Requirement';
      else if (/query|question|sawal|doubt|ask|puch|info|enquir/.test(tl)) v = 'Query';
      if (!v) return {ok: false, msg: 'Please say “query” or “requirement”.'};
      setRadio('etype', v, 'etype'); return {ok: true, ack: v + '.'};
    }},
  {key: 'qtype', when: () => val('etype') === 'Query', ask: () => 'What is the query about: design, product, pricing, timeline, or a custom design reference?', chips: () => CFG.queryTypes,
    handle(t) {
      const tl = norm(t); let v = '';
      if (/reference|photo|image|picture|tasveer|pic/.test(tl)) v = CFG.refQuery;
      else if (/price|pricing|rate|cost|kitna|quote|budget/.test(tl)) v = 'Pricing';
      else if (/time|timeline|deliver|kab|when|days|week/.test(tl)) v = 'Timeline';
      else if (/product|fabric|material|item|catalog/.test(tl)) v = 'Product';
      else if (/design/.test(tl)) v = 'Design';
      if (!v) return {ok: false, msg: 'Please pick a query type.'};
      setRadio('qtype', v, 'qtype'); return {ok: true, ack: v + '.'};
    }},
  {key: 'details', when: () => !!val('etype'),
    ask: () => val('etype') === 'Requirement' ? 'Please describe what the customer needs.' : "What exactly is the customer asking? I'll note it in details.",
    handle(t) {
      const v = t.trim();
      if (v.length < 3) return {ok: false, msg: 'Please say the details again.'};
      setVal('details', v.charAt(0).toUpperCase() + v.slice(1), 'details'); return {ok: true, ack: 'Details noted.'};
    }},
  {key: 'images', when: () => val('etype') === 'Query' && val('qtype') === CFG.refQuery,
    ask: () => 'Since this is a design reference, please add at least one design photo using the upload box in the form. I’ll continue as soon as it’s added.', chips: () => ['Upload image'],
    handle() { return images.length ? {ok: true, ack: 'Images added.'} : {ok: false, msg: 'I still don’t see an image. Tap “Upload image” to add one.', chips: ['Upload image']}; }},
  {key: 'confirm', ask: () => 'Here is the summary:\n' + summary() + '\n\nShall I register this enquiry?', speak: () => "Here's the summary on screen. Shall I register this enquiry?", chips: () => ['Yes, register', 'Change something', 'Cancel'],
    handle(t) {
      const tl = norm(t);
      if (/change|edit|update|badlo|badal|modify|galat|wrong|fix/.test(tl) || isNo(t)) {
        const k = fieldFrom(tl);
        if (!k) return {ok: false, msg: 'What would you like to change?', chips: isIn() ? ['Lead type', 'Name', 'Phone', 'Email', 'Customer type', 'Source', 'Enquiry type', 'Details'] : ['Lead type', 'Customer code', 'Enquiry type', 'Details']};
        clearKey(k); advance('Okay.'); return {done: true};
      }
      const k2 = fieldFrom(tl); if (k2 && tl.split(' ').length <= 3) { clearKey(k2); advance('Okay.'); return {done: true}; }
      if (isYes(t)) { doSubmit(); return {done: true}; }
      return {ok: false, msg: 'Say “yes” to register, “change” followed by a field, or “cancel”.'};
    }}
];

function summary() {
  const L = [];
  if (isIn()) {
    const code = $('source').value === CFG.employeeSource ? $('empAcid').value : $('source').value === CFG.referralSource ? $('refAcid').value : '';
    L.push('• Lead: Incoming · ' + $('source').value + (code ? ' (' + code + ')' : ''));
    L.push('• Customer: ' + $('cName').value + ' · ' + $('cPhone').value + ($('cEmail').value ? ' · ' + $('cEmail').value : ''));
    L.push('• Type: ' + val('ctype'));
  } else {
    const c = Backend.byCode('cust', $('custAcid').value);
    L.push('• Lead: Outbound');
    L.push('• Customer: ' + c.code + ' · ' + c.name + ' · ' + c.phone);
  }
  L.push('• Enquiry: ' + val('etype') + (val('etype') === 'Query' && val('qtype') ? ' · ' + val('qtype') : ''));
  L.push('• Details: ' + $('details').value);
  if (!$('refWrap').hidden) L.push('• Design photos: ' + images.length);
  return L.join('\n');
}

function fieldFrom(tl) {
  const map = [['custCode', /customer code|partner/], ['empCode', /employee|staff/], ['refCode', /associate|referr?al|architect|designer/],
    ['email', /mail/], ['phone', /phone|number|mobile|contact/], ['ctype', /customer type|type of customer|business|consumer|end customer/],
    ['name', /name|naam/], ['source', /source/], ['lead', /lead|incoming|outbound/], ['qtype', /query type/],
    ['etype', /enquiry type|type of enquiry|requirement|query/], ['details', /detail|description|message|remark/], ['images', /image|photo|picture/],
    ['custCode', /code|customer/], ['empCode', /code/], ['refCode', /code/]];
  // only offer to change fields that are part of the current path
  const hit = map.find(m => { const st = stepOf(m[0]); return m[1].test(tl) && (!st.when || st.when()); });
  return hit ? hit[0] : null;
}

function clearKey(k) {
  if (k === 'name') $('cName').value = '';
  if (k === 'phone') $('cPhone').value = '';
  if (k === 'email') { $('cEmail').value = ''; A.emailAsked = false; }
  if (['ctype', 'lead', 'etype', 'qtype'].includes(k)) document.querySelectorAll(`input[name="${k}"]`).forEach(r => r.checked = false);
  if (k === 'source') $('source').value = '';
  const t = Object.keys(LOOKUPS).find(t => LOOKUPS[t].key === k);
  if (t) { $(t + 'Acid').value = ''; note(t, ''); }
  if (k === 'details') $('details').value = '';
  if (k === 'images') { images = []; renderThumbs(); }
  refresh();
}

function isFilled(k) {
  switch (k) {
    case 'name': return !!$('cName').value.trim();
    case 'phone': return PHONE_RE.test($('cPhone').value.replace(/[\s\-()]/g, ''));
    case 'email': return A.emailAsked || EMAIL_RE.test($('cEmail').value.trim());
    case 'ctype': case 'lead': case 'etype': case 'qtype': return !!val(k);
    case 'custCode': return !!Backend.byCode('cust', $('custAcid').value);
    case 'empCode': return !!Backend.byCode('emp', $('empAcid').value);
    case 'refCode': return !!Backend.byCode('ref', $('refAcid').value);
    case 'source': return !!$('source').value;
    case 'details': return !!$('details').value.trim();
    case 'images': return images.length > 0;
    default: return false;
  }
}

const stepOf = k => STEPS.find(s => s.key === k);

function advance(prefix) {
  const s = STEPS.find(s => (!s.when || s.when()) && !isFilled(s.key));
  A.key = s.key; A.sub = null; markAsking(s.key === 'confirm' ? null : s.key);
  const text = (prefix ? prefix + ' ' : '') + s.ask();
  const spoken = s.speak ? (prefix ? prefix + ' ' : '') + s.speak() : null;
  say(text, s.chips ? s.chips() : [], spoken);
}

function startFlow(prefillName) {
  if (curView !== 'new') go('new');
  const cont = formHasData();
  if (!cont) resetForm();
  A.flow = 'enquiry'; A.emailAsked = cont && !!$('cPhone').value;
  $('modebar').textContent = 'Voice mode · the assistant is filling this form. You can still type or tap any field yourself.';
  if (prefillName) setVal('cName', title(prefillName), 'name');
  advance(cont ? "Let's finish this enquiry. I'll only ask for what's missing." : "Sure, let's register a new enquiry. Say “cancel” anytime, or fill any field by hand.");
}

function endFlow() {
  A.flow = null; A.key = null; A.sub = null; markAsking(null);
  $('modebar').textContent = 'Manual mode · tap the mic or say “new enquiry” to switch to voice at any point, even half-way through.';
}

function stepInput(text) {
  const s = stepOf(A.key), r = s.handle(text);
  if (r.done) return;
  if (r.pending) return say(r.msg, r.chips || []);
  if (!r.ok) return say(r.msg, r.chips || (s.chips ? s.chips() : []));
  advance(r.ack || '');
}

function doSubmit() {
  const r = submitForm(true);
  if (r.ok) {
    const p = r.p, extra = r.alerts.map(a => a.ch === 'Reminder' ? 'a follow-up reminder for the sales team tomorrow' : a.ch + ' to ' + a.to.split(' · ')[0]);
    endFlow();
    say(`Done! Enquiry ${r.enquiryId} is registered for ${p.name}. I've also queued ${extra.slice(0, -1).join(', ')}${extra.length > 1 ? ' and ' : ''}${extra[extra.length - 1]}.`, ['Show enquiries', 'New enquiry', 'Show follow-ups'],
      `Done! Enquiry ${r.enquiryId.replace('ENQ-', 'E N Q ')} is registered for ${p.name}. WhatsApp and follow-up reminders are queued.`);
    addMsg('sys', '✓ ' + r.enquiryId + ' saved');
    return;
  }
  if (r.errs) { advance("I can't register yet: " + r.errs[0].msg + '.'); return; }
  say(r.message || 'Could not save.');
}

function manualEdit() {
  if (!A.flow || A.demo) return;
  clearTimeout(manualEdit.t);
  manualEdit.t = setTimeout(() => { if (A.flow && isFilled(A.key)) advance('Thanks, I see you filled that in the form.'); }, 500);
}
function imagesChanged() { if (A.flow && A.key === 'images' && images.length) advance('Thanks, I can see the reference image.'); }


/* ---------- intents (outside the form flow) ---------- */

function handle(text) {
  const t = norm(text);
  if (!t) return;

  if (A.flow) {
    if (/^(cancel|stop|abort|exit|quit|rehne do|chhodo|band karo|ruk)\b/.test(t) || t === 'cancel enquiry') {
      endFlow(); return say("Okay, I've stopped. What you filled is still in the form, and you can finish it by hand or say “new enquiry” to continue.", ['New enquiry', 'Show enquiries']);
    }
    if (/^(repeat|again|phir se|dobara|what)\b/.test(t)) return advance('');
    if (/^(back|go back|previous|pichhe|undo)\b/.test(t)) {
      const order = STEPS.map(s => s.key), idx = order.indexOf(A.key);
      for (let i = idx - 1; i >= 0; i--) { const s = STEPS[i]; if ((!s.when || s.when()) && isFilled(s.key)) { clearKey(s.key); break; } }
      return advance('Going back.');
    }
    if (A.key === 'images' && /upload/.test(t)) { $('file').click(); return; }
    return stepInput(text);
  }

  const wantsEnq = /(enquir|inquir|enqury|inquery|enkuiry)/.test(t);
  if (/(how many|kitni|kitne|count|total)/.test(t) && wantsEnq) {
    const today = DB.enquiries.filter(e => sameDay(e.at, new Date()));
    return say(`${today.length} enquiries today, ${DB.enquiries.length} in total. ${DB.enquiries.filter(e => e.status === 'New' || e.status === 'Follow-up').length} are still open.`, ['Show enquiries', 'New enquiry']);
  }
  const idm = t.match(/(?:enq|enquiry|inquiry|number)\D{0,4}(\d{3,4})/);
  if (idm && /(status|detail|show|kya|check|batao|of)/.test(t)) {
    const e = DB.enquiries.find(x => x.id === 'ENQ-' + idm[1]);
    if (!e) return say(`I couldn't find ENQ-${idm[1]}.`);
    flashId = e.id; go('enquiries');
    return say(`${e.id}: ${e.name}, ${e.etype}${e.qtype ? ' about ' + e.qtype.toLowerCase() : ''}, source: ${srcText(e)}. Status: ${e.status}. Details: ${e.details}`);
  }
  if (wantsEnq && (/(new|naya|nayi|nai|register|create|enter|fill|generate|add|dal|daal|banao|start|form|karo|lena|leni|book|log)/.test(t))) {
    const nm = text.match(/\b(?:for|customer)\s+([A-Za-z][A-Za-z .]{1,40})$/i);
    return startFlow(nm ? nm[1].trim() : null);
  }
  if (wantsEnq || /lead/.test(t)) { go('enquiries'); return say(`Here are all ${DB.enquiries.length} enquiries, newest first.`, ['New enquiry', 'Aaj kitni enquiries aayi?']); }
  if (/(add|new|naya|create).*(associate|architect|designer)/.test(t)) { go('associates'); openModal(null); return say('Opened the add-associate form.'); }
  if (/associate|architect|designer/.test(t)) { go('associates'); return say(`${DB.associates.length} associates on record.`); }
  if (/(send|bhejo|bhej).*(remind|alert|whats|follow|message)/.test(t)) { const n = sendDue(); go('alerts'); return say(n ? `Sent ${n} queued alerts (simulated).` : 'Nothing is queued right now.'); }
  if (/remind|follow|alert|notif|whats ?app|pending/.test(t)) {
    go('alerts'); const p = pending();
    return say(`${p.length} alerts are queued. Next: ${p[0] ? p[0].ch + ' to ' + p[0].to.split(' · ')[0] + ' at ' + fmtDT(p[0].at) : 'none'}.`, ['Send all reminders', 'New enquiry']);
  }
  if (/order/.test(t)) { go('orders'); return say(`${DB.orders.length} orders in progress. ${DB.orders[DB.orders.length - 1].id} is due for installation soonest.`); }
  if (/dashboard|home|overview/.test(t)) { go('dashboard'); return say('Here is the dashboard.'); }
  if (/stock|inventory/.test(t)) { go('soon', 'Inventory'); return say('Inventory is a placeholder in this demo. In the live ERP I would read stock from the inventory sheet.'); }
  if (/^(hi|hello|hey|namaste|help)\b/.test(t) || /what can you do/.test(t)) {
    return say('I can register enquiries, show enquiries or an enquiry’s status, open associates and orders, and check or send follow-up alerts. Try “new enquiry daalo”.', ['New enquiry', 'Show follow-ups', 'Status of ENQ 1045']);
  }
  say("Sorry, I didn't get that. Try “new enquiry”, “show enquiries”, “pending follow-ups” or “open orders”.", ['New enquiry', 'Show enquiries', 'Show follow-ups']);
}


/* ================= CHAT UI ================= */

function addMsg(role, text, voice) {
  const d = document.createElement('div');
  d.className = 'm ' + role + (voice ? ' voice' : '');
  d.textContent = text;
  $('msgs').appendChild(d);
  $('msgs').scrollTop = $('msgs').scrollHeight;
  return d;
}

function setChips(list) {
  $('chips').innerHTML = (list || []).map(c => `<button type="button" data-chip="${esc(c)}">${esc(c)}</button>`).join('');
}

$('chips').addEventListener('click', e => {
  const b = e.target.closest('[data-chip]'); if (!b) return;
  if (b.dataset.chip === 'Upload image') { $('file').click(); return; }
  userSaid(b.dataset.chip, false);
});

function say(text, chips, spoken) { addMsg('bot', text); setChips(chips); Voice.speak(spoken || text); }
function userSaid(text, voice) { if (!text.trim()) return; A.lastVoice = !!voice; addMsg('user', text, voice); handle(text); }

$('chatForm').addEventListener('submit', e => { e.preventDefault(); const v = $('chatIn').value; $('chatIn').value = ''; userSaid(v, false); });
$('cmdForm').addEventListener('submit', e => { e.preventDefault(); const v = $('cmdIn').value; $('cmdIn').value = ''; openAsstMobile(); userSaid(v, false); });

function openAsstMobile() { $('asst').classList.add('open'); $('scrim').classList.add('open'); }
function closeAsstMobile() { $('asst').classList.remove('open'); $('scrim').classList.remove('open'); }
$('askBtn').onclick = openAsstMobile;
$('asstClose').onclick = closeAsstMobile;
$('scrim').onclick = closeAsstMobile;
$('fab').onclick = () => { openAsstMobile(); Voice.toggle(); };


/* ================= VOICE LAYER ================= */

const Voice = {
  dict: null, tts: null, sr: null, rec: null, listening: false, speakOn: true, hands: false,
  buf: '', interimEl: null, silT: null, speaking: false,

  label() {
    const inEngine = this.dict ? 'Claude dictation' : this.sr ? 'Browser speech (Chrome)' : null;
    const outEngine = this.tts ? 'Claude voice' : window.speechSynthesis ? 'browser voice' : null;
    $('engine').textContent = inEngine
      ? `Mic: ${inEngine} · Replies: ${outEngine || 'text only'}`
      : 'Voice input is not available in this view. Typing works the same; open the file in Chrome for the mic.';
    $('mic').disabled = !inEngine;
  },
  setState(s) { $('aState').textContent = s; },
  showInterim(t) {
    if (!this.interimEl) this.interimEl = addMsg('user', '', true);
    this.interimEl.classList.add('interim');
    this.interimEl.textContent = t || '…';
    $('msgs').scrollTop = $('msgs').scrollHeight;
  },
  clearInterim() { if (this.interimEl) { this.interimEl.remove(); this.interimEl = null; } },
  toggle() { this.listening ? this.stop(true) : this.start(); },

  start() {
    if (this.listening) return;
    this.buf = ''; this.cancelSpeech();
    if (this.dict) {
      this.dict.start().catch(err => {
        this.listening = false; this.ui();
        if (err && (err.code || err) === 'not_granted') { this.dict = null; this.label(); say('Microphone permission was declined, so please type instead. Everything works the same.'); }
      });
      this.listening = true; this.ui(); this.showInterim('Listening…'); return;
    }
    if (this.sr) {
      const r = new this.sr(); this.rec = r; r.lang = 'en-IN'; r.interimResults = true; r.continuous = false;
      r.onresult = e => {
        let txt = '', fin = '';
        for (let i = 0; i < e.results.length; i++) { txt += e.results[i][0].transcript; if (e.results[i].isFinal) fin += e.results[i][0].transcript; }
        this.showInterim(txt); if (fin) this.buf = fin;
      };
      r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('Microphone access is blocked. Allow it in the browser’s address bar, or type below.'); };
      r.onend = () => { this.listening = false; this.ui(); this.clearInterim(); const b = this.buf.trim(); this.buf = ''; if (b) userSaid(b, true); };
      try { r.start(); this.listening = true; this.ui(); this.showInterim('Listening…'); } catch (e) {}
    }
  },

  async stop(manual) {
    if (this.dict && this.listening) { try { await this.dict.stop(); } catch (e) {} this.listening = false; this.ui(); this.flush(); return; }
    if (this.rec) { try { this.rec.stop(); } catch (e) {} }
  },
  flush() { clearTimeout(this.silT); this.clearInterim(); const b = this.buf.trim(); this.buf = ''; if (b) userSaid(b, true); },
  onDictPartial(text) { this.showInterim((this.buf + ' ' + text).trim()); clearTimeout(this.silT); },
  onDictFinal(text) {
    this.buf = (this.buf + ' ' + text).trim(); this.showInterim(this.buf);
    clearTimeout(this.silT);
    this.silT = setTimeout(() => {
      if (this.hands) this.flush();
      else this.stop(false);
    }, 1300);
  },
  ui() {
    $('mic').classList.toggle('on', this.listening);
    $('fab').classList.toggle('on', this.listening);
    this.setState(this.listening ? 'Listening… tap mic to stop' : this.speaking ? 'Speaking…' : 'Ready · speak or type');
  },
  cancelSpeech() { try { if (this.tts) this.tts.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} },
  speak(text) {
    const plain = String(text).replace(/[•✓“”]/g, '').replace(/\n+/g, '. ').slice(0, 1900);
    if (!this.speakOn) return this.afterSpeak();
    if (this.dict && this.listening) return;
    if (this.tts) {
      this.speaking = true; this.ui();
      this.tts.speak(plain, {language: 'en'}).catch(() => {}).finally(() => { this.speaking = false; this.ui(); this.afterSpeak(); });
      return;
    }
    if (window.speechSynthesis) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(plain); u.lang = 'en-IN'; u.rate = 1.03;
      const v = speechSynthesis.getVoices().find(v => /en[-_]IN/i.test(v.lang)); if (v) u.voice = v;
      u.onend = u.onerror = () => { this.speaking = false; this.ui(); this.afterSpeak(); };
      this.speaking = true; this.ui(); speechSynthesis.speak(u); return;
    }
    this.afterSpeak();
  },
  afterSpeak() {
    if (this.hands && !this.dict && this.sr && A.flow && A.lastVoice && !A.demo) setTimeout(() => this.start(), 250);
  }
};

Voice.sr = window.SpeechRecognition || window.webkitSpeechRecognition || null;
Voice.label();
$('mic').onclick = () => Voice.toggle();
$('tSpeak').onclick = function () { Voice.speakOn = !Voice.speakOn; this.setAttribute('aria-pressed', Voice.speakOn); if (!Voice.speakOn) Voice.cancelSpeech(); };
$('tHands').onclick = function () { Voice.hands = !Voice.hands; this.setAttribute('aria-pressed', Voice.hands); toast(Voice.hands ? 'Hands-free on: the mic stays open between answers' : 'Hands-free off: tap the mic for each answer'); };

if (window.claude && window.claude.use) {
  window.claude.use('dictation').then(d => {
    if (!d) return; Voice.dict = d; Voice.label();
    d.onPartial(({text}) => Voice.onDictPartial(text));
    d.onFinal(({text}) => Voice.onDictFinal(text));
    d.onState(({state}) => { if (state === 'idle' && Voice.listening) { Voice.listening = false; Voice.ui(); Voice.flush(); } });
  }).catch(() => {});
  window.claude.use('tts').then(t => { if (!t) return; Voice.tts = t; Voice.label(); }).catch(() => {});
}


/* ================= GUIDED DEMO ================= */

function demoImage() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 440;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, '#dfe9ee'); g.addColorStop(1, '#f6efe6');
  x.fillStyle = g; x.fillRect(0, 0, 640, 440);
  x.fillStyle = '#9fb9c6'; x.fillRect(170, 70, 300, 300);
  for (let side = 0; side < 2; side++) for (let i = 0; i < 9; i++) {
    x.fillStyle = i % 2 ? '#e9dccb' : '#f3e9db';
    const bx = side ? 470 - (i + 1) * 15 + 110 : 60 + i * 15;
    x.fillRect(bx, 40, 15, 360);
  }
  x.fillStyle = '#7a5a3a'; x.fillRect(40, 32, 560, 8);
  x.fillStyle = '#1f4a5c'; x.font = 'bold 20px sans-serif';
  x.fillText('Customer reference: linen sheer', 170, 425);
  return c.toDataURL('image/jpeg', .8);
}

const DEMO = ['Naya enquiry daalo', 'incoming', 'Rahul Mehta', 'nine eight two zero one two three four five six', 'rahul dot mehta at gmail dot com', 'end customer',
  'architect referral', 'Neha Sharma', 'haan', 'query', 'custom design reference',
  'Customer wants sheer linen curtains like this photo for a 12 foot living room window, with a blackout layer behind',
  '__IMG__', 'yes, register it'];

$('tDemo').onclick = async function () {
  if (A.demo) { A.demo = false; this.textContent = '▶ Guided demo'; return; }
  A.demo = true; this.textContent = '■ Stop demo'; openAsstMobile();
  if (A.flow) endFlow();
  resetForm();
  for (const u of DEMO) {
    if (!A.demo) break;
    await sleep(900);
    let w = 0; while ((Voice.speaking) && w < 200 && A.demo) { await sleep(100); w++; }
    await sleep(500); if (!A.demo) break;
    if (u === '__IMG__') { images.push({data: demoImage(), name: 'reference.jpg'}); renderThumbs(); addMsg('sys', '📎 reference.jpg uploaded'); imagesChanged(); continue; }
    userSaid(u, true);
  }
  A.demo = false; this.textContent = '▶ Guided demo';
};


/* ================= BOOT ================= */

renderAll();
addMsg('bot', "Namaste! I'm your Drapesy assistant. Tap the mic and say something like “new enquiry daalo”, or type it. You can also use every screen by hand.");
setChips(['New enquiry', 'Show follow-ups', 'Aaj kitni enquiries aayi?']);