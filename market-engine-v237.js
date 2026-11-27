
(function(){
'use strict';
if(window.BiteVoyageMarket237){window.BiteVoyageMarket237.scan();return;}

function initCore(root){
'use strict';
if(root.dataset.bvmReady237==='1')return true;
if(root.dataset.bvmStarting237==='1')return false;
// A failed attempt must not permanently block initialization.
if(document.readyState==='loading')if(!root.querySelector('#bvm-end237'))return false;
var required=['bvm-find','bvm-region','bvm-date','bvm-key','bvm-verified','bvm-reset','bvm-random','bvm-share','bvm-results'];
var missing=required.filter(function(id){return !root.querySelector('#'+id);});
if(missing.length){root.dataset.bvmIssue237='missing:'+missing.join(',');return false;}
var realRows=root.querySelectorAll('.bvm-group tr[id^=bvm-market-]');
if(!realRows.length){root.dataset.bvmIssue237='no-market-rows';return false;}
// Optional status nodes may be relocated or removed by the publishing template.
function ensure(id,tag,parent,cls){var el=root.querySelector('#'+id);if(!el){el=document.createElement(tag);el.id=id;if(cls)el.className=cls;parent.appendChild(el);}return el;}
var find=root.querySelector('#bvm-find'),results=root.querySelector('#bvm-results');
ensure('bvm-clock','p',find,'bvm-note');ensure('bvm-live','p',find,'bvm-live');ensure('bvm-toast','div',root,'bvm-toast').hidden=true;
ensure('bvm-result-title','h2',results);ensure('bvm-result-count','small',results);
ensure('bvm-empty','div',results,'bvm-empty');var emptyActions=ensure('bvm-empty-actions','div',results,'bvm-empty-actions');var showAll=ensure('bvm-show-all','button',emptyActions,'bvm-btn');showAll.type='button';if(!showAll.textContent.trim())showAll.textContent='\uc804\uccb4 \uc2dc\uc7a5 \ubcf4\uae30';
ensure('bvm-month-end','p',results,'bvm-alert');
Array.from(root.querySelectorAll('.bvm-group')).forEach(function(g){if(!g.dataset.region)g.dataset.region=g.id;var h=g.querySelector('h3')||g;var c=g.querySelector('.bvm-group-count');if(!c){c=document.createElement('span');c.className='bvm-group-count';h.appendChild(c);}});
Array.from(realRows).forEach(function(row){if(!row.dataset.key)row.dataset.key=row.textContent;var cell=row.querySelector('td:nth-child(2)')||row;var label=row.querySelector('.bvm-next');if(!label){label=document.createElement('span');label.className='bvm-sub bvm-next';cell.appendChild(label);}if(!row.hasAttribute('data-days')){var day=row.querySelector('.bvm-days');var nums=day?day.textContent.match(/\d+/g):null;row.dataset.days=nums?nums.join(','):'';} });
root.dataset.bvmStarting237='1';
var status=root.querySelector('#bvm-search-status');
var controls=['bvm-region','bvm-date','bvm-key','bvm-verified','bvm-reset','bvm-random','bvm-share'].map(function(id){return root.querySelector('#'+id);}).filter(Boolean);
var cleanups=[];
function listen(el,type,fn){el.addEventListener(type,fn);cleanups.push(function(){el.removeEventListener(type,fn);});}
try{
controls.forEach(function(el){if(!['bvm-reset','bvm-random','bvm-share'].includes(el.id))el.disabled=false;});
var $=function(id){return root.querySelector('#'+id);};
var all=function(sel){return Array.from(root.querySelectorAll(sel));};
var groups=all('.bvm-group'),rows=all('.bvm-group tr[id^=bvm-market-]'),buttons=all('#bvm-find [data-mode]');
var region=$('bvm-region'),date=$('bvm-date'),key=$('bvm-key'),verified=$('bvm-verified');
var mode='today',visible=[],today='',saved=new Set(),toastTimer=0;
var store='bitevoyage-market-v2-favorites';
try{var stored=JSON.parse(localStorage.getItem(store)||'[]');if(Array.isArray(stored))saved=new Set(stored.filter(function(id){return rows.some(function(r){return r.id===id;});}));}catch(e){}
function iso(d){return d.toISOString().slice(0,10);}
function koreanToday(){return iso(new Date(Date.now()+32400000));}
function plus(d,n){var t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return iso(t);}
function weekend(d){var dow=new Date(d+'T00:00:00Z').getUTCDay();return dow===0?[plus(d,-1),d]:[plus(d,6-dow),plus(d,7-dow)];}
function pretty(d){var t=new Date(d+'T00:00:00Z');return Number(d.slice(5,7))+'\uc6d4 '+Number(d.slice(8))+'\uc77c ('+'\uc77c\uc6d4\ud654\uc218\ubaa9\uae08\ud1a0'[t.getUTCDay()]+')';}
function validDate(d){if(!/^(19\d\d|20\d\d|2100)-\d{2}-\d{2}$/.test(d))return false;var t=new Date(d+'T00:00:00Z');return !isNaN(t.getTime())?iso(t)===d:false;}
function norm(v){return String(v||'').normalize('NFKC').toLowerCase().replace(/[\s\u00b7\u318d\u2022.,()\-]/g,'');}
function daysFor(row){return row.dataset.days?row.dataset.days.split(',').map(Number):[];}
function match(row,d){var n=Number(d.slice(8));if(n===31)return false;return daysFor(row).some(function(x){return n%10===x%10;});}
function next(row,d){if(!daysFor(row).length)return '';for(var i=0;i!==41;i++){var n=plus(d,i);if(match(row,n))return n;}return '';}
function relativeDates(){if(mode==='today')return [today];if(mode==='tomorrow')return [plus(today,1)];if(mode==='weekend')return weekend(today);if(mode==='date')return validDate(date.value)?[date.value]:[];return [];}
function live(t){$('bvm-live').textContent=t;}
function toast(t){live(t);var el=$('bvm-toast');clearTimeout(toastTimer);el.textContent=t;el.hidden=false;toastTimer=setTimeout(function(){el.hidden=true;},3500);}
function setFavorite(row){var b=row.querySelector('.bvm-fav'),on=saved.has(row.id);if(!b)return;b.setAttribute('aria-pressed',String(on));b.textContent=on?'\u2605 \uc800\uc7a5\ub428':'\u2606 \uc800\uc7a5';b.setAttribute('aria-label',(row.querySelector('.bvm-name')||row).textContent+(on?' \uc800\uc7a5 \ucde8\uc18c':' \uc800\uc7a5'));}
function render(){
 today=koreanToday();$('bvm-clock').textContent='\ud55c\uad6d\uc2dc\uac04 \uc624\ub298 \u00b7 '+pretty(today)+' \u00b7 '+today;
 var dates=relativeDates(),timed=mode!=='all'?mode!=='saved':false;
 if(['today','tomorrow','weekend'].includes(mode))date.value=dates[0];
 buttons.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.mode===mode));});
 verified.disabled=!timed;var tokens=key.value.trim().split(/\s+/).filter(Boolean).map(norm),reg=region.value;visible=[];var official=0,reference=0,other=0;
 groups.forEach(function(g){var count=0;g.querySelectorAll('tr[id^=bvm-market-]').forEach(function(row){
 var matchesRegion=reg==='all'||reg===g.dataset.region||(reg==='merged'?['gwangju','jeonnam'].includes(g.dataset.region):false);
 var matchesKey=tokens.every(function(t){return norm(row.dataset.key).includes(t);});
 var show=matchesRegion?matchesKey:false;
 if(mode==='saved')if(!saved.has(row.id))show=false;
 if(timed){if(verified.checked)if(row.dataset.status!=='official')show=false;if(!dates.some(function(d){return match(row,d);}))show=false;}
 row.hidden=!show;if(!show){var help=row.querySelector('.bvm-map-help');if(help)help.open=false;}
 if(show){visible.push(row);count++;if(row.dataset.status==='official')official++;else if(daysFor(row).length)reference++;else other++;}
 var nextLabel=row.querySelector('.bvm-next'),n=next(row,today);
 if(!nextLabel){nextLabel=document.createElement('span');nextLabel.className='bvm-sub bvm-next';(row.querySelector('td:nth-child(2)')||row).appendChild(nextLabel);}
 nextLabel.textContent=n?(n===today?'\uc624\ub298 \uc815\uae30 \uc7a5\ub0a0':'\ub2e4\uc74c \uc815\uae30 \uc7a5\ub0a0 '+pretty(n)):'';
 if(timed?show:false){nextLabel.textContent=mode==='today'?'\uc624\ub298 \uc815\uae30 \uc7a5\ub0a0':'\ud574\ub2f9 \uc7a5\ub0a0 '+dates.filter(function(d){return match(row,d);}).map(pretty).join(' / ');}
 setFavorite(row);
 });g.hidden=count===0;g.classList.toggle('bvm-single',count===1);var gc=g.querySelector('.bvm-group-count');if(gc)gc.textContent=count?'\u00b7 '+count+'\uac1c':'';});
 var heading=mode==='all'?'\uc804\uad6d \uc2dc\uc7a5 \uc7a5\ub0a0\ud45c':mode==='saved'?'\uc800\uc7a5\ud55c \uc2dc\uc7a5':mode==='weekend'?'\uc774\ubc88 \uc8fc\ub9d0 \u00b7 '+dates.map(pretty).join(' ~ '):mode==='today'?'\uc624\ub298 \u00b7 '+pretty(today)+' \uc7a5\ub0a0':mode==='tomorrow'?'\ub0b4\uc77c \u00b7 '+pretty(dates[0])+' \uc7a5\ub0a0':dates.length?pretty(dates[0])+' \uc7a5\ub0a0':'\ubc29\ubb38\uc77c\uc744 \uc120\ud0dd\ud558\uc138\uc694';
 $('bvm-result-title').textContent=heading;
 $('bvm-result-count').textContent=visible.length+'\uac1c \uc2dc\uc7a5 \u00b7 \uacf5\uc2dd \ud655\uc778 '+official+'\uac1c'+(reference?' \u00b7 \ucc38\uace0 \uc77c\uc815 '+reference+'\uac1c':'')+(other?' \u00b7 \uc7a5\ub0a0 \ubbf8\ud655\uc778 '+other+'\uac1c':'');
 var quickCount=$('bvm-quick-count235');if(quickCount)quickCount.textContent=$('bvm-result-count').textContent;var quickJump=$('bvm-jump235');if(quickJump)quickJump.hidden=false;
 $('bvm-empty').hidden=visible.length!==0;$('bvm-empty-actions').hidden=visible.length!==0||mode==='all';$('bvm-random').disabled=visible.length===0;
 $('bvm-empty').textContent=mode==='saved'?'\uc800\uc7a5\ud55c \uc2dc\uc7a5\uc774 \uc5c6\uac70\ub098 \uac80\uc0c9 \uc870\uac74\uacfc \ub9de\uc9c0 \uc54a\uc2b5\ub2c8\ub2e4. \uc804\uccb4 \uc2dc\uc7a5\uc5d0\uc11c \uad00\uc2ec \uc2dc\uc7a5\uc744 \uc800\uc7a5\ud574 \ubcf4\uc138\uc694.':timed?(!dates.length?'\ubc29\ubb38 \uc608\uc815\uc77c\uc744 \uc120\ud0dd\ud574 \uc8fc\uc138\uc694.':verified.checked?'\uc870\uac74\uc5d0 \ub9de\ub294 \uacf5\uc2dd \ud655\uc778 \uc2dc\uc7a5\uc774 \uc5c6\uc2b5\ub2c8\ub2e4. \uacf5\uc2dd \ud655\uc778 \ud544\ud130\ub97c \ud574\uc81c\ud558\uba74 \ucc38\uace0 \uc77c\uc815\ub3c4 \ubcfc \uc218 \uc788\uc2b5\ub2c8\ub2e4.':'\uc870\uac74\uc5d0 \ub9de\ub294 \uc815\uae30 \uc7a5\ub0a0 \uc815\ubcf4\uac00 \uc5c6\uc2b5\ub2c8\ub2e4. \ub0a0\uc9dc\ub098 \uc9c0\uc5ed\uc744 \ubc14\uafd4 \ubcf4\uc138\uc694.'):'\uc870\uac74\uc5d0 \ub9de\ub294 \uc2dc\uc7a5\uc774 \uc5c6\uc2b5\ub2c8\ub2e4. \uc9c0\uc5ed\uc774\ub098 \uac80\uc0c9\uc5b4\ub97c \ubcc0\uacbd\ud574 \ubcf4\uc138\uc694.';
 var monthEnd=timed?dates.some(function(d){return d.slice(8)==='31';}):false;
 $('bvm-month-end').hidden=!monthEnd;
}
function jump(el){if(el)el.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
function setMode(m){mode=m;live('');render();}
function fallback(text){var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';root.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();if(!ok){window.prompt('\uc544\ub798 \ub0b4\uc6a9\uc744 \ubcf5\uc0ac\ud558\uc138\uc694.',text);return false;}return true;}
function copy(text){if(navigator.clipboard){if(window.isSecureContext)return navigator.clipboard.writeText(text).then(function(){return true;}).catch(function(){return fallback(text);});}return Promise.resolve(fallback(text));}
function copyMessage(text,msg){Promise.resolve().then(function(){return copy(text);}).then(function(ok){toast(ok?msg:'\uc790\ub3d9 \ubcf5\uc0ac\uac00 \uc81c\ud55c\ub418\uc5b4 \uc218\ub3d9 \ubcf5\uc0ac \ucc3d\uc744 \ud45c\uc2dc\ud588\uc2b5\ub2c8\ub2e4.');}).catch(function(){toast('\ubcf5\uc0ac\ud560 \uc218 \uc5c6\uc2b5\ub2c8\ub2e4. \ub0b4\uc6a9\uc744 \uc9c1\uc811 \uc120\ud0dd\ud574 \ubcf5\uc0ac\ud574 \uc8fc\uc138\uc694.');});}
try{var params=new URL(location.href).searchParams,m=params.get('bvmMode'),rr=params.get('bvmRegion'),dd=params.get('bvmDate');if(['today','tomorrow','weekend','all','date','saved'].includes(m))mode=m;if(rr)if(Array.from(region.options).some(function(o){return o.value===rr;}))region.value=rr;if(params.has('bvmQ'))key.value=params.get('bvmQ').slice(0,120);verified.checked=params.get('bvmOfficial')==='1';if(mode==='date'){if(validDate(dd||''))date.value=dd;else date.value=koreanToday();}
 var hash=location.hash.slice(1);if(!m)if(groups.some(function(g){return g.id===hash;})){region.value=hash;mode='all';}
}catch(e){}
if(!validDate(date.value))date.value=koreanToday();
if(!region.value)region.value='all';
all('.bvm-js').forEach(function(el){el.hidden=false;});render();
buttons.forEach(function(b){listen(b,'click',function(event){event.preventDefault();if(b.dataset.mode==='saved'){region.value='all';key.value='';}if(b.dataset.mode==='date')if(!validDate(date.value))date.value=koreanToday();setMode(b.dataset.mode);if(mode==='date')date.focus();});});
listen(region,'change',function(){live('');render();});listen(key,'input',function(){live('');render();});listen(verified,'change',function(){live('');render();});listen(date,'change',function(){setMode('date');});
listen($('bvm-show-all'),'click',function(){setMode('all');jump($('bvm-results'));});
listen($('bvm-reset'),'click',function(){region.value='all';key.value='';verified.checked=false;setMode('today');});
listen($('bvm-random'),'click',function(){if(!visible.length)return;var row=visible[Math.floor(Math.random()*visible.length)];toast('\ucd94\ucc9c: '+(row.querySelector('.bvm-name')||row).textContent);jump(row);var map=row.querySelector('.bvm-map');if(map)map.focus({preventScroll:true});});
listen($('bvm-share'),'click',function(){var u=new URL(location.href);u.hash='bvm-find';u.searchParams.set('bvmMode',mode==='saved'?'all':mode);if(mode==='date')u.searchParams.set('bvmDate',date.value);else u.searchParams.delete('bvmDate');u.searchParams.set('bvmRegion',region.value);if(key.value.trim())u.searchParams.set('bvmQ',key.value.trim());else u.searchParams.delete('bvmQ');u.searchParams.set('bvmOfficial',verified.checked?'1':'0');copyMessage(u.href,mode==='saved'?'\uc804\uccb4 \uc2dc\uc7a5 \uac80\uc0c9 \ub9c1\ud06c\ub97c \ubcf5\uc0ac\ud588\uc2b5\ub2c8\ub2e4. \uc800\uc7a5 \ubaa9\ub85d\uc740 \uacf5\uc720\ub418\uc9c0 \uc54a\uc2b5\ub2c8\ub2e4.':'\uac80\uc0c9 \ub9c1\ud06c\ub97c \ubcf5\uc0ac\ud588\uc2b5\ub2c8\ub2e4.');});
listen(root,'click',function(e){var target=e.target.closest('button,a[data-region-link]');if(!target||!root.contains(target))return;
 if(target.matches('[data-region-link]')){e.preventDefault();region.value=target.dataset.regionLink;key.value='';setMode('all');jump(root.querySelector('#'+target.dataset.regionLink));return;}
 if(target.classList.contains('bvm-copy')){var row=target.closest('tr');copyMessage(row.querySelector('.bvm-address').textContent,'\uc8fc\uc18c\ub97c \ubcf5\uc0ac\ud588\uc2b5\ub2c8\ub2e4.');return;}
 if(target.classList.contains('bvm-fav')){var r=target.closest('tr');if(saved.has(r.id))saved.delete(r.id);else saved.add(r.id);try{localStorage.setItem(store,JSON.stringify(Array.from(saved)));toast(saved.has(r.id)?'\uad00\uc2ec \uc2dc\uc7a5\uc5d0 \uc800\uc7a5\ud588\uc2b5\ub2c8\ub2e4.':'\uc800\uc7a5\uc744 \ud574\uc81c\ud588\uc2b5\ub2c8\ub2e4.');}catch(err){toast('\ube0c\ub77c\uc6b0\uc800 \uc800\uc7a5\uc774 \uc81c\ud55c\ub418\uc5b4 \uc774\ubc88 \ubc29\ubb38\uc5d0\ub9cc \ubc18\uc601\ub429\ub2c8\ub2e4.');}render();}
});
$('bvm-share').disabled=false;$('bvm-reset').disabled=false;
if(status)status.hidden=true;
var backup=$('bvm-backup235');if(backup)backup.hidden=true;
// Market rows are identified by ID, not by the number of table rows (ads can inject rows).
var dataNote=$('bvm-data-note235');if(dataNote){dataNote.hidden=rows.length===101;dataNote.textContent='\ud604\uc7ac \ud398\uc774\uc9c0\uc5d0\uc11c '+rows.length+'\uac1c \uc2dc\uc7a5\uc744 \uc77d\uc5c8\uc2b5\ub2c8\ub2e4. \uc804\uccb4 101\uac1c \ubaa9\ub85d\uc774 \ud544\uc694\ud558\uba74 \uc0c8\ub85c\uace0\uce68\ud558\uac70\ub098 \ub3c5\ub9bd \uac80\uc0c9\uc744 \uc774\uc6a9\ud558\uc138\uc694.';}
if(rows.length!==101)if(backup)backup.hidden=false;
function checkDay(){if(koreanToday()!==today)render();}
listen(document,'visibilitychange',checkDay);listen(window,'pageshow',checkDay);var dayTimer=window.setInterval(checkDay,60000);cleanups.push(function(){clearInterval(dayTimer);});
root.dataset.ready='1';root.dataset.bvmReady237='1';delete root.dataset.bvmIssue237;delete root.dataset.bvmFailed237;
root.bvmCleanup237=function(){cleanups.splice(0).forEach(function(fn){fn();});};
}catch(err){
cleanups.splice(0).forEach(function(fn){try{fn();}catch(e){}});clearTimeout(toastTimer);
root.dataset.ready='0';delete root.dataset.bvmReady237;root.dataset.bvmIssue237='init-error';
controls.forEach(function(el){el.disabled=el.id==='bvm-random'||el.id==='bvm-share'||el.id==='bvm-reset';});
Array.from(root.querySelectorAll('.bvm-group,.bvm-group tr[id^=bvm-market-]')).forEach(function(el){el.hidden=false;});
Array.from(root.querySelectorAll('.bvm-js')).forEach(function(el){if(el.id!=='bvm-find')el.hidden=true;});
var backup=$('bvm-backup235');if(backup)backup.hidden=false;
if(status){status.hidden=false;status.textContent='\uac80\uc0c9 \ucd08\uae30\ud654\uc5d0 \uc2e4\ud328\ud588\uc2b5\ub2c8\ub2e4. \ud398\uc774\uc9c0\ub97c \uc0c8\ub85c\uace0\uce68\ud558\uac70\ub098 \uc544\ub798 \uc804\uccb4 \uc2dc\uc7a5 \ubaa9\ub85d\uc744 \uc774\uc6a9\ud558\uc138\uc694.';}
console.warn('Market search initialization; retry scheduled',err);
}finally{root.dataset.bvmStarting237='0';}
return root.dataset.bvmReady237==='1';
}




function initExtra(root){
'use strict';
if(root.dataset.bvmReady237!=='1')return;if(root.dataset.bvmExtra237==='1')return;
if(!['bvm-cal23','bvm-cal-grid','bvm-last-region231','bvm-cal-title','bvm-cal-prev','bvm-cal-next','bvm-day23','bvm-result231','bvm-extra231'].every(function(id){return root.querySelector('#'+id);}))return;
root.dataset.bvmExtra237='1';
var $=function(id){return root.querySelector('#'+id);};
var rows=Array.from(root.querySelectorAll('.bvm-group tr[id^=bvm-market-]'));
var region=$('bvm-region'),date=$('bvm-date'),key=$('bvm-key'),verified=$('bvm-verified');
var panel=$('bvm-cal23'),grid=$('bvm-cal-grid'),last=$('bvm-last-region231'),pref='bitevoyage-market-v23-region',month='',manualMonth=false;
function iso(d){return d.toISOString().slice(0,10);}
function koreanToday(){return iso(new Date(Date.now()+32400000));}
function plus(d,n){var t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return iso(t);}
function weekend(d){var dow=new Date(d+'T00:00:00Z').getUTCDay();return dow===0?[plus(d,-1),d]:[plus(d,6-dow),plus(d,7-dow)];}
function pretty(d){var t=new Date(d+'T00:00:00Z');return Number(d.slice(5,7))+'\uc6d4 '+Number(d.slice(8))+'\uc77c ('+'\uc77c\uc6d4\ud654\uc218\ubaa9\uae08\ud1a0'[t.getUTCDay()]+')';}
function validDate(d){if(!/^(19\d\d|20\d\d|2100)-\d{2}-\d{2}$/.test(d))return false;var t=new Date(d+'T00:00:00Z');return !isNaN(t.getTime())?iso(t)===d:false;}
function norm(v){return String(v||'').normalize('NFKC').toLowerCase().replace(/[\s\u00b7\u318d\u2022.,()\-]/g,'');}
function daysFor(row){return row.dataset.days?row.dataset.days.split(',').map(Number):[];}
function match(row,d){var n=Number(d.slice(8));if(n===31)return false;return daysFor(row).some(function(x){return n%10===x%10;});}
function next(row,d){if(!daysFor(row).length)return '';for(var i=0;i!==41;i++){var n=plus(d,i);if(match(row,n))return n;}return '';}

function toast(t){$('bvm-live').textContent=t;}
function currentMode(){var b=root.querySelector('[data-mode][aria-pressed=true]');return b?b.dataset.mode:'today';}
function validRegion(v){return Array.from(region.options).some(function(o){return o.value===v;});}
function readLast(){try{return localStorage.getItem(pref)||'';}catch(e){return '';}}
function updateLast(){var v=readLast();last.hidden=!validRegion(v)||v==='all'||v===region.value;if(!last.hidden){var opt=Array.from(region.options).find(function(o){return o.value===v;});last.textContent='\ucd5c\uadfc \uc9c0\uc5ed: '+opt.textContent+' \ubd88\ub7ec\uc624\uae30';}}
function remember(){try{localStorage.setItem(pref,region.value);}catch(e){}updateLast();}
function eligible(row){var g=row.closest('.bvm-group'),reg=region.value;var ok=reg==='all'||reg===g.dataset.region||(reg==='merged'?['gwangju','jeonnam'].includes(g.dataset.region):false);if(!ok)return false;if(verified.checked)if(row.dataset.status!=='official')return false;return key.value.trim().split(/\s+/).filter(Boolean).map(norm).every(function(t){return norm(row.dataset.key).includes(t);});}
function refreshCalendar(){if(!panel.open)return;var now=koreanToday(),mode=currentMode();if(!manualMonth||!month)month=(validDate(date.value)?date.value:now).slice(0,7);var dt=new Date(month+'-01T00:00:00Z'),y=dt.getUTCFullYear(),m=dt.getUTCMonth();$('bvm-cal-title').textContent=y+'\ub144 '+(m+1)+'\uc6d4';grid.textContent='';'\uc77c\uc6d4\ud654\uc218\ubaa9\uae08\ud1a0'.split('').forEach(function(v){var x=document.createElement('span');x.textContent=v;grid.appendChild(x);});for(var i=0;i!==dt.getUTCDay();i++){grid.appendChild(document.createElement('span'));}var count=new Date(Date.UTC(y,m+1,0)).getUTCDate(),candidates=rows.filter(eligible);for(var day=1;day!==count+1;day++){var d=month+'-'+String(day).padStart(2,'0'),b=document.createElement('button');b.type='button';b.dataset.calDate=d;b.textContent=String(day);b.setAttribute('aria-pressed',String(mode==='date'?date.value===d:false));if(d===now)b.setAttribute('aria-current','date');var sm=document.createElement('small'),num=day===31?0:candidates.filter(function(r){return match(r,d);}).length;sm.textContent=day===31?'\ud655\uc778':num+'\uacf3';b.appendChild(sm);b.setAttribute('aria-label',pretty(d)+(day===31?' \uc2dc\uc7a5\ubcc4 \ud655\uc778':' '+num+'\uacf3'));if(day===31)b.disabled=true;grid.appendChild(b);}$('bvm-cal-prev').disabled=month==='1900-01';$('bvm-cal-next').disabled=month==='2100-12';}
function shift(n){if(!month)return;var d=new Date(month+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);var y=d.getUTCFullYear();if(Math.min(1900,y)!==1900||Math.max(2100,y)!==2100)return;month=iso(d).slice(0,7);manualMonth=true;refreshCalendar();}
function update(){var now=koreanToday(),n=Number(now.slice(8)),a=n%5||5;$('bvm-day23').textContent=n===31?'\uc624\ub298\uc740 31\uc77c - \uc2dc\uc7a5\ubcc4 \uc6b4\uc601 \ud655\uc778':'\uc624\ub298\uc758 \uc815\uae30 \uc7a5\ub0a0: '+a+'\u00b7'+(a+5)+'\uc77c\uc7a5';$('bvm-result231').textContent=$('bvm-result-title').textContent+' / '+$('bvm-result-count').textContent;var mode=currentMode();rows.forEach(function(r){var label=r.querySelector('.bvm-next'),d=next(r,now);if(!label||!d||r.hidden)return;var diff=Math.round((Date.parse(d+'T00:00:00Z')-Date.parse(now+'T00:00:00Z'))/86400000);if(mode==='all'||mode==='saved'){if(diff!==0)if(!label.textContent.includes('(D-'))label.textContent+=' (D-'+diff+')';}else if(mode==='tomorrow'||mode==='date'){if(date.value===d)if(diff!==0)if(!label.textContent.includes('(D-'))label.textContent+=' (D-'+diff+')';}});updateLast();refreshCalendar();}
function escIcs23(t){return String(t).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
function foldIcs23(t){var enc=new TextEncoder(),lines=[],line='',bytes=0;Array.from(t).forEach(function(c){var n=enc.encode(c).length;if(Math.max(75,bytes+n)!==75){lines.push(line);line=' ';bytes=1;}line+=c;bytes+=n;});lines.push(line);return lines.join('\r\n');}
function saveIcs23(row){var d=next(row,koreanToday());if(!d)return;var name=row.querySelector('.bvm-name').textContent,address=row.querySelector('.bvm-address').textContent;var compact=function(x){return x.replace(/-/g,'');};var stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BiteVoyage//Market Finder 2.3//KO','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+row.id+'-'+d+'@bitevoyage.com','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compact(d),'DTEND;VALUE=DATE:'+compact(plus(d,1)),'SUMMARY:'+escIcs23(name+' \uc815\uae30 \uc7a5\ub0a0'),'LOCATION:'+escIcs23(address),'DESCRIPTION:'+escIcs23('\uc815\uae30 \uc7a5\ub0a0 \ucc38\uace0 \uc77c\uc815\uc785\ub2c8\ub2e4. \uc2e4\uc81c \uac1c\uc7a5 \uc5ec\ubd80\ub294 \ucd9c\ubc1c \uc804 \ud655\uc778\ud558\uc138\uc694.\nhttps://www.bitevoyage.com/2025/09/korea-5day-market-guide.html?bvmMode=all#'+row.id),'END:VEVENT','END:VCALENDAR'];var u=URL.createObjectURL(new Blob([lines.map(foldIcs23).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=row.id+'-'+d+'.ics';root.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},30000);toast('\uc7a5\ub0a0 \uc77c\uc815 \ud30c\uc77c\uc744 \ubc1b\uc558\uc2b5\ub2c8\ub2e4. \uce98\ub9b0\ub354 \uc571\uc5d0\uc11c \uc5f4\uc5b4 \ucd94\uac00\ud558\uc138\uc694.');}

region.addEventListener('change',remember);
last.addEventListener('click',function(){var v=readLast();if(validRegion(v)){region.value=v;region.dispatchEvent(new Event('change',{bubbles:true}));}});
root.addEventListener('click',function(e){if(e.target.closest('#bvm-reset')){try{localStorage.removeItem(pref);}catch(err){}updateLast();}else if(e.target.closest('[data-region-link]'))remember();});
panel.addEventListener('toggle',function(){if(panel.open){manualMonth=false;refreshCalendar();}});
$('bvm-cal-prev').addEventListener('click',function(){shift(-1);});$('bvm-cal-next').addEventListener('click',function(){shift(1);});
grid.addEventListener('click',function(e){var b=e.target.closest('[data-cal-date]');if(!b||b.disabled)return;date.value=b.dataset.calDate;date.dispatchEvent(new Event('change',{bubbles:true}));});
rows.forEach(function(row){if(!daysFor(row).length)return;var b=document.createElement('button');b.className='bvm-ics23';b.type='button';b.textContent='\ub2e4\uc74c \uc7a5\ub0a0 \uc77c\uc815 \uc800\uc7a5';b.addEventListener('click',function(){try{saveIcs23(row);}catch(e){toast('\uc774 \uae30\uae30\uc5d0\uc11c \uc77c\uc815 \ud30c\uc77c\uc744 \uc800\uc7a5\ud558\uc9c0 \ubabb\ud588\uc2b5\ub2c8\ub2e4.');}});var cell=row.querySelector('td:nth-child(2)');if(cell)cell.appendChild(b);});
var observer=new MutationObserver(function(){try{update();}catch(e){console.warn('Market optional tools:',e);}});observer.observe($('bvm-result-count'),{childList:true,characterData:true,subtree:true});
update();panel.hidden=false;$('bvm-extra231').hidden=false;
}
var running=false,pending=0,attempts=new WeakMap();
function scan(force){
 if(running)return;running=true;
 try{Array.from(document.querySelectorAll('[id=bvm-root]')).forEach(function(root){
  try{
   if(root.dataset.bvmReady237==='1')return;
   var a=attempts.get(root)||{count:0,time:0};
   var elapsed=Date.now()-a.time;if(!force)if(Math.max(elapsed,Math.min(3000,150*Math.pow(2,Math.min(a.count,5))))!==elapsed)return;
   a.count++;a.time=Date.now();attempts.set(root,a);
   if(initCore(root)){
    if(location.hash==='#bvm-find')if(root.dataset.bvmLanded237!=='1'){root.dataset.bvmLanded237='1';requestAnimationFrame(function(){var target=root.querySelector('#bvm-find');if(target)target.scrollIntoView({block:'start',behavior:'auto'});});}
    try{initExtra(root);}catch(e){console.warn('Optional market tools:',e);}
   }
  }catch(e){root.dataset.bvmStarting237='0';root.dataset.bvmIssue237='scan-error';console.warn('Market scan; retry scheduled',e);}
 });}finally{running=false;}
}
function requestScan(){if(pending)return;pending=setTimeout(function(){pending=0;scan(false);},100);}
function pendingRoot(){return Array.from(document.querySelectorAll('[id=bvm-root]')).some(function(r){return r.dataset.bvmReady237!=='1';});}
function report(){Array.from(document.querySelectorAll('[id=bvm-root]')).forEach(function(root){if(root.dataset.bvmReady237==='1')return;var status=root.querySelector('#bvm-search-status');if(status){status.hidden=false;status.textContent='\ubcf8\ubb38 \uac80\uc0c9\uc744 \uc2dc\uc791\ud558\uc9c0 \ubabb\ud588\uc2b5\ub2c8\ub2e4. \uc7a0\uc2dc \ud6c4 \uc7ac\uc2dc\ub3c4\ud558\uac70\ub098 \ub3c5\ub9bd \uac80\uc0c9\uc744 \uc774\uc6a9\ud558\uc138\uc694.';}var b=root.querySelector('#bvm-backup235');if(b)b.hidden=false;});}
var timer=0;
function schedule(){if(timer)return;var ticks=0;timer=setInterval(function(){ticks++;scan(false);if(!pendingRoot())if(document.readyState!=='loading'){clearInterval(timer);timer=0;return;}if(ticks===80){clearInterval(timer);timer=0;report();}},500);}
function wake(){scan(true);if(pendingRoot()||document.readyState==='loading')schedule();}
window.BiteVoyageMarket237={scan:wake};
// On first visit a parser-complete DOM is preferred, but an intact end marker permits an earlier start.
wake();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wake,{once:true});
window.addEventListener('load',wake,{once:true});window.addEventListener('pageshow',wake);
document.addEventListener('visibilitychange',function(){if(!document.hidden)wake();});
// Only additions affecting an uninitialized market root trigger a scan. Never remove or hide ad elements.
if(typeof MutationObserver==='function')new MutationObserver(function(records){if(records.some(function(r){return Array.from(r.addedNodes).some(function(n){return n.nodeType===1?Boolean(n.id==='bvm-root'||n.querySelector('[id=bvm-root]')||n.closest('[id=bvm-root]:not([data-bvm-ready237="1"])')):false;});})){requestScan();if(pendingRoot())schedule();}}).observe(document.documentElement,{childList:true,subtree:true});
})();
