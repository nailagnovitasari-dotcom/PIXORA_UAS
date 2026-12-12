(function(){'use strict';
var grid=document.getElementById('wishlist-grid');if(!grid||typeof WORKSHOPS==='undefined')return;
var KEY=(typeof STORAGE_KEYS!=='undefined'&&STORAGE_KEYS.wishlist)||'pixora.wishlist.v1';
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!==undefined)e.textContent=txt;return e;}
function read(){try{var p=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(p)?p.filter(function(id,i){return typeof id==='string'&&p.indexOf(id)===i;}):[];}catch(e){return[];}}
function write(ids){try{localStorage.setItem(KEY,JSON.stringify(ids));return true;}catch(e){return false;}}
function seats(w){if(window.PIXORA&&PIXORA.getSeatsLeft)return PIXORA.getSeatsLeft(w);return Math.max(0,w.capacity-w.seatsTaken);}
function toast(m){if(window.PIXORA&&PIXORA.showToast)PIXORA.showToast(m);}
function render(){
 var ids=read();grid.textContent='';
 var items=ids.map(function(id){return WORKSHOPS.find(function(w){return w.id===id;});}).filter(Boolean);
 // prune stale ids
 if(items.length!==ids.length)write(items.map(function(w){return w.id;}));
 if(!items.length){
  var e=el('div','empty-state');
  e.appendChild(el('h3','','Nothing saved yet.'));
  e.appendChild(el('p','','Tap the heart on any workshop to keep it here. Your wishlist lives only in this browser.'));
  var a=el('a','btn btn--primary','Browse workshops →');a.href='workshops.html';e.appendChild(a);
  grid.appendChild(e);return;
 }
 items.forEach(function(w){
  var card=el('article','work-card');
  var cover=el('div','work-cover '+w.coverClass);
  if(w.cover){cover.classList.add('has-art');var art=el('img','cover-art');art.src=w.cover;art.alt=w.coverAlt||(w.title+' poster artwork — '+w.tagline);art.width=800;art.height=600;art.loading='lazy';art.decoding='async';art.addEventListener('error',function(){art.remove();cover.classList.remove('has-art');var s=cover.querySelector('.cover-scrim');if(s)s.remove();});cover.appendChild(art);cover.appendChild(el('span','cover-scrim'));}
  var kick=el('span','cover-kicker',w.category+' · Lab '+String(w.lab).padStart(2,'0'));kick.setAttribute('aria-hidden','true');cover.appendChild(kick);
  var ct=el('span','cover-title');ct.innerHTML=w.coverTitle;ct.setAttribute('aria-hidden','true');cover.appendChild(ct);
  var cmeta=el('span','cover-meta',w.date+' · '+w.mode);cmeta.setAttribute('aria-hidden','true');cover.appendChild(cmeta);cover.appendChild(el('span','cover-shape'));
  card.appendChild(cover);
  var body=el('div','work-card__body');
  body.appendChild(el('h3','work-card__title',w.title));
  body.appendChild(el('p','work-card__tagline',w.tagline));
  body.appendChild(el('p','work-card__info',w.level+' · '+w.duration+' · '+seats(w)+' seats left'));
  var acts=el('div','finder-card__actions');
  var det=el('a','btn btn--ghost btn--sm','View details');det.href='workshops.html?workshop='+encodeURIComponent(w.id);acts.appendChild(det);
  var res=el('a','btn btn--primary btn--sm','Reserve seat');res.href='registration.html?workshop='+encodeURIComponent(w.id);acts.appendChild(res);
  var rem=el('button','btn btn--text-danger btn--sm','Remove');rem.type='button';rem.dataset.removeId=w.id;acts.appendChild(rem);
  body.appendChild(acts);card.appendChild(body);grid.appendChild(card);
 });
}
grid.addEventListener('click',function(e){
 var b=e.target.closest('[data-remove-id]');if(!b)return;
 var next=read().filter(function(id){return id!==b.dataset.removeId;});
 if(write(next)){render();toast('Removed from your wishlist.');updateNav();}
});
function updateNav(){document.querySelectorAll('[data-nav-wishlist-count]').forEach(function(elx){elx.textContent=String(read().length);});}
render();updateNav();
})();
