(function(){'use strict';
var grid=document.getElementById('instructors-grid');if(!grid||typeof INSTRUCTOR_PROFILES==='undefined')return;
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!==undefined)e.textContent=txt;return e;}
grid.textContent='';
INSTRUCTOR_PROFILES.forEach(function(p){
 var taught=(typeof WORKSHOPS!=='undefined'?WORKSHOPS:[]).filter(function(w){return w.mentor&&w.mentor.name===p.name;});
 var card=el('article','instructor-card');
 var av=el('span','avatar',p.initials||p.name.split(' ').map(function(x){return x[0];}).join(''));av.setAttribute('aria-hidden','true');card.appendChild(av);
 card.appendChild(el('h3','',p.name));
 card.appendChild(el('p','instructor-role',p.specialization+' · '+(p.role||'')));
 card.appendChild(el('p','',p.bio));
 var sr=el('div','skill-row');(p.skills||[]).forEach(function(s){sr.appendChild(el('span','tag',s));});card.appendChild(sr);
 var wk=el('div','');wk.appendChild(el('p','instructor-role','Workshops taught (demo catalog)'));
 if(taught.length){taught.forEach(function(w){var a=el('a','text-link',w.title+' →');a.href='workshops.html?workshop='+encodeURIComponent(w.id);a.style.display='block';a.style.marginTop='6px';wk.appendChild(a);});}
 else wk.appendChild(el('p','','No current workshop listed.'));
 card.appendChild(wk);
 card.appendChild(el('p','','Illustrative demo profile.'));card.lastChild.style.fontSize='.8rem';
 grid.appendChild(card);
});
})();
