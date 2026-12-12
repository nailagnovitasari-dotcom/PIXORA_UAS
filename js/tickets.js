(function(){'use strict';
var list=document.getElementById('tickets-list');if(!list)return;
var KEY=(typeof STORAGE_KEYS!=='undefined'&&STORAGE_KEYS.bookings)||'pixora.bookings.v1';
var filter='all';var current=null;
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!==undefined)e.textContent=txt;return e;}
function read(){try{var p=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(p)?p:[];}catch(e){return[];}}
function fmt(n){return 'Rp '+Number(n||0).toLocaleString('id-ID');}
function fmtDate(iso){var d=new Date(iso+'T00:00:00');return isNaN(d)?iso:d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'});}
function fmtBooked(iso){var d=new Date(iso);return isNaN(d)?'':d.toLocaleString('en-GB',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});}
function toast(m){if(window.PIXORA&&PIXORA.showToast)PIXORA.showToast(m);}
function workshopFor(b){try{var all=(window.PIXORA_DATA&&PIXORA_DATA.workshops)||(typeof WORKSHOPS!=='undefined'?WORKSHOPS:[]);return all.find(function(w){return w.id===b.workshopId;})||null;}catch(e){return null;}}
function metaFor(b){var w=workshopFor(b)||{};return{location:b.location||w.location||'PIXORA Studio, Yogyakarta',mode:b.mode||w.mode||'On-site',duration:b.duration||w.duration||'',coverClass:b.coverClass||w.coverClass||'cover--photo',cover:b.cover||w.cover||'',coverAlt:w.coverAlt||'',tagline:w.tagline||'',title:w.title||b.workshopTitle||'',mentor:b.mentor||(w.mentor?w.mentor.name:'')};}
function fillPrint(b){
 var area=document.getElementById('print-area');if(!area)return;area.textContent='';document.body.classList.add('is-printing-ticket');
 var m=metaFor(b);
 var head=el('div','print-head');var brand=el('div','print-brand','PIXORA.');brand.appendChild(el('small','','Make · Explore · Create'));
 head.appendChild(brand);head.appendChild(el('span','print-status'+(b.status==='cancelled'?' print-status--cancelled':''),b.status==='cancelled'?'Cancelled':'Confirmed'));area.appendChild(head);
 area.appendChild(el('h1','print-workshop',b.workshopTitle||'PIXORA Workshop'));
 area.appendChild(el('p','print-sub',fmtDate(b.workshopDate)+' · '+(b.workshopTime||'')+' WIB'+(m.duration?' · '+m.duration:'')));
 [['Booking reference',b.id],['Participant',b.participant?b.participant.fullName:'' ],['Location',m.location+' · '+m.mode],['Mentor',m.mentor],['Ticket type',b.ticketName],['Quantity',String(b.qty)],['Unit price',fmt(b.unitPrice)],['Total',fmt(b.total)],['Booked at',fmtBooked(b.createdAt)]].forEach(function(r){if(r[1]===''||r[1]===undefined)return;var row=el('div','print-row');row.appendChild(el('span','',r[0]));row.appendChild(el('strong','',String(r[1])));area.appendChild(row);});
 area.appendChild(el('p','print-note','Demo booking — no real payment was processed. This ticket was saved on this device only. Please show the booking reference on arrival.'));
 area.appendChild(el('p','print-foot','PIXORA · Season 01 / 2027 · hello@pixora.studio'));
}
window.addEventListener('afterprint',function(){document.body.classList.remove('is-printing-ticket');});
function render(){
 var bookings=read().slice().sort(function(a,b){return new Date(b.createdAt)-new Date(a.createdAt);});
 var counts={all:bookings.length,confirmed:0,cancelled:0};
 bookings.forEach(function(b){if(counts[b.status]!==undefined)counts[b.status]++;});
 ['all','confirmed','cancelled'].forEach(function(k){var e=document.getElementById('ticket-count-'+k);if(e)e.textContent=String(counts[k]);});
 document.querySelectorAll('[data-ticket-filter]').forEach(function(btn){var on=btn.dataset.ticketFilter===filter;btn.classList.toggle('is-active',on);btn.setAttribute('aria-pressed',String(on));});
 list.textContent='';
 var shown=bookings.filter(function(b){return filter==='all'||b.status===filter;});
 if(!shown.length){
  var e=el('div','empty-state');
  e.appendChild(el('h3','',bookings.length?'No tickets in this filter.':'No tickets yet.'));
  e.appendChild(el('p','',bookings.length?'Try the All filter to see every booking.':'Book a workshop and your ticket will appear here, ready to print.'));
  var a=el('a','btn btn--primary','Browse workshops →');a.href='workshops.html';e.appendChild(a);
  list.appendChild(e);return;
 }
 shown.forEach(function(b){
  var wrap=el('article','ticket-stub'+(b.status==='cancelled'?' booking-card--muted':''));
  var main=el('div','ticket-stub__main');
  var m=metaFor(b);
  var cover=el('div','ticket-cover '+m.coverClass);if(m.cover){cover.classList.add('has-art');var tart=el('img','cover-art');tart.src=m.cover;tart.alt=m.coverAlt||((m.title||b.workshopTitle||'')+' poster artwork'+(m.tagline?' — '+m.tagline:''));tart.width=800;tart.height=600;tart.loading='lazy';tart.decoding='async';tart.addEventListener('error',function(){tart.remove();cover.classList.remove('has-art');var ts=cover.querySelector('.cover-scrim');if(ts)ts.remove();});cover.appendChild(tart);cover.appendChild(el('span','cover-scrim'));}var cm=el('span','ticket-cover-meta','PIXORA · '+m.mode);cover.appendChild(cm);var ct=el('span','cover-title',b.workshopTitle||'');cover.appendChild(ct);var cs=el('span','cover-shape');cs.setAttribute('aria-hidden','true');cover.appendChild(cs);main.appendChild(cover);
  var head=el('div','booking-card__head');
  var hm=el('div','');hm.appendChild(el('span','booking-code',b.id));hm.appendChild(el('h3','',b.workshopTitle));head.appendChild(hm);
  head.appendChild(el('span','status '+(b.status==='cancelled'?'status--cancelled':'status--confirmed'),b.status==='cancelled'?'Cancelled':'Confirmed'));
  main.appendChild(head);
  main.appendChild(el('p','booking-date',fmtDate(b.workshopDate)+' · '+((b.workshopTime||'09:00–15:00')+' WIB')+(m.duration?' · '+m.duration:'')+' · '+m.location+' · '+m.mode+' · with '+m.mentor));
  var facts=el('dl','booking-facts');
  [['Participant',b.participant?b.participant.fullName:''],['Ticket',b.ticketName+' × '+b.qty],['Total',fmt(b.total)]].forEach(function(f){var d=document.createElement('div');d.appendChild(el('dt','',f[0]));d.appendChild(el('dd','',f[1]));facts.appendChild(d);});
  main.appendChild(facts);
  main.appendChild(el('p','booking-booked','Booked '+fmtBooked(b.createdAt)));
  var acts=el('div','booking-card__actions');
  var det=el('button','btn btn--ghost btn--sm','View booking details');det.type='button';det.dataset.action='details';det.dataset.id=b.id;acts.appendChild(det);
  var pr=el('button','btn btn--primary btn--sm','Print ticket');pr.type='button';pr.dataset.action='print';pr.dataset.id=b.id;acts.appendChild(pr);
  main.appendChild(acts);
  wrap.appendChild(main);
  var side=el('div','ticket-stub__side');side.appendChild(el('span','','ADMIT'));
  side.appendChild(el('strong','',b.id));side.appendChild(el('div','barcode'));side.setAttribute('aria-hidden','true');
  wrap.appendChild(side);list.appendChild(wrap);
 });
}
document.querySelectorAll('[data-ticket-filter]').forEach(function(btn){btn.addEventListener('click',function(){filter=btn.dataset.ticketFilter;render();});});
list.addEventListener('click',function(e){
 var btn=e.target.closest('[data-action]');if(!btn)return;
 var b=read().find(function(x){return x.id===btn.dataset.id;});if(!b)return;
 if(btn.dataset.action==='print'){fillPrint(b);window.print();return;}
 if(btn.dataset.action==='details'){
  current=b;
  document.getElementById('ticket-detail-title').textContent=b.workshopTitle;
  var body=document.getElementById('ticket-detail-body');body.textContent='';
  var dl=el('dl','booking-detail-list');
  [['Booking reference',b.id],['Status',b.status==='cancelled'?'Cancelled':'Confirmed'],['Participant',b.participant?b.participant.fullName:''],['Email',b.participant?b.participant.email:''],['WhatsApp',b.participant?b.participant.phone:''],['City',b.participant?b.participant.city:''],['Ticket',b.ticketName],['Quantity',String(b.qty)],['Unit price',fmt(b.unitPrice)],['Total',fmt(b.total)],['Workshop date',fmtDate(b.workshopDate)],['Time',((b.workshopTime||'')+' WIB')],['Duration',metaFor(b).duration],['Location',metaFor(b).location],['Format',metaFor(b).mode],['Mentor',metaFor(b).mentor],['Booked at',fmtBooked(b.createdAt)]].forEach(function(f){var d=document.createElement('div');d.appendChild(el('dt','',f[0]));d.appendChild(el('dd','',f[1]));dl.appendChild(d);});
  body.appendChild(dl);
  var dlg=document.getElementById('ticket-dialog');if(dlg&&dlg.showModal)dlg.showModal();
 }
});
var closeBtn=document.getElementById('ticket-close');var dlg=document.getElementById('ticket-dialog');
if(closeBtn&&dlg)closeBtn.addEventListener('click',function(){dlg.close();});
var printBtn=document.getElementById('ticket-print');
if(printBtn)printBtn.addEventListener('click',function(){if(current){fillPrint(current);window.print();}});
render();
})();
