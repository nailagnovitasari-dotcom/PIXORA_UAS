(function(){'use strict';
var grid=document.getElementById('gallery-grid');var filters=document.getElementById('gallery-filters');
var dialog=document.getElementById('gallery-dialog');
if(!grid||!filters||typeof GALLERY_ITEMS==='undefined')return;
var active='all';var lastTrigger=null;
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!==undefined)e.textContent=txt;return e;}
function label(id){var c=(GALLERY_CATEGORIES||[]).find(function(x){return x.id===id;});return c?c.label:id;}
function makeChip(id,text){var b=el('button','chip'+(active===id?' is-active':''),text);b.type='button';b.dataset.galleryFilter=id;b.setAttribute('aria-pressed',String(active===id));return b;}
function renderFilters(){filters.textContent='';filters.appendChild(makeChip('all','All work'));GALLERY_CATEGORIES.forEach(function(c){filters.appendChild(makeChip(c.id,c.label));});}
function render(){
 renderFilters();grid.textContent='';
 var items=GALLERY_ITEMS.filter(function(i){return active==='all'||i.category===active;});
 if(!items.length){var e=el('div','empty-state');e.appendChild(el('h3','','No sample work in this category yet.'));grid.appendChild(e);return;}
 items.forEach(function(item){
  var card=el('button','gallery-card');card.type='button';card.dataset.galleryId=item.id;card.setAttribute('aria-haspopup','dialog');
  var cover=el('div','work-cover '+item.coverClass);cover.setAttribute('aria-hidden','true');
  cover.appendChild(el('span','cover-kicker',label(item.category)+' · Sample'));
  var ct=el('span','cover-title');ct.innerHTML=item.coverTitle;cover.appendChild(ct);
  cover.appendChild(el('span','cover-meta',item.meta||''));cover.appendChild(el('span','cover-shape'));
  card.appendChild(cover);
  var body=el('div','gallery-card__body');
  body.appendChild(el('h3','',item.title));body.appendChild(el('p','',item.description));
  body.appendChild(el('span','sample-label','Sample work — View details →'));
  card.appendChild(body);grid.appendChild(card);
 });
}
function openItem(id,trigger){
 var item=GALLERY_ITEMS.find(function(i){return i.id===id;});if(!item)return;lastTrigger=trigger||null;
 var cover=document.getElementById('gallery-detail-cover');cover.className='work-cover '+item.coverClass;
 document.getElementById('gallery-detail-cover-title').innerHTML=item.coverTitle;
 document.getElementById('gallery-detail-category').textContent=label(item.category)+' · '+(item.meta||'');
 document.getElementById('gallery-detail-title').textContent=item.title;
 document.getElementById('gallery-detail-desc').textContent=item.description+' This is illustrative sample work for the PIXORA demo, not a participant submission.';
 document.getElementById('gallery-detail-link').href='workshops.html?workshop='+encodeURIComponent(item.workshopId);
 if(dialog&&!dialog.open&&dialog.showModal)dialog.showModal();
 var c=document.getElementById('gallery-close');if(c)c.focus({preventScroll:true});
}
filters.addEventListener('click',function(e){var b=e.target.closest('[data-gallery-filter]');if(!b)return;active=b.dataset.galleryFilter;render();});
grid.addEventListener('click',function(e){var c=e.target.closest('[data-gallery-id]');if(c)openItem(c.dataset.galleryId,c);});
var closeBtn=document.getElementById('gallery-close');
if(closeBtn)closeBtn.addEventListener('click',function(){if(dialog&&dialog.close)dialog.close();});
if(dialog){dialog.addEventListener('click',function(e){if(e.target===dialog&&dialog.close)dialog.close();});
 dialog.addEventListener('close',function(){if(lastTrigger&&document.contains(lastTrigger))lastTrigger.focus({preventScroll:true});lastTrigger=null;});}
render();
})();
