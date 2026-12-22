(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
'use strict';
var esc=core.esc,Q=core.Q,on=core.on,root=core.root,TP=core.TP;
var G=[
 ['Basics',[['v','Release','select',['1','2','3']],['tenant','Customer (tenant)','number'],['test','Test mode: no motion, fixed clock','check'],['toasts','Pop-up messages','select',['','0'],['On','Off']],['server','Send events to the local server','check']]],
 ['Office',[['office','Office button and banners','check'],['notify','Banners','select',['','0','quiet'],['On','Off','Quiet']],['checkout','Checkout in Shop Stand and Pay Gateway','check']]],
 ['Sign-in',[['security','Security level','select',['0','1','2','3','4','5','push','sso','passkey','invite'],['Open','Password','Emailed code','Authenticator code','Text-message code','Picture puzzle','Phone approval','Single sign-on','Passkey only','Invite only']],['lockout','Lock after this many wrong tries','number'],['timeout','Sign out after idle (minutes, or 30s)','text'],['stepup','Ask for a code before delete or reset','check'],['newdevice','Email about new devices','check'],['role','Role without sign-in','select',['','staff','contractor','customer'],['Admin','Staff','Contractor','Customer']]]],
 ['Annoyances',[['cookies','Cookie banner','check'],['tour','Product tour','check'],['slow','Slow screens (ms)','number'],['flaky','Share of saves that fail (0 to 1)','text'],['frame','Support chat in an iframe','check'],['shadow','Button in shadow DOM','check'],['upload','File upload in forms','check'],['rich','Rich-text notes in forms','check'],['dates','Custom date picker','check'],['sensitive','Fake sensitive data','check']]]
];
function val(k){return Q[k]==null?'':String(Q[k])}
function field(f){var k=f[0],id='set-'+k,v=val(k);
 if(f[2]==='check')return'<label class="set-check" for="'+id+'"><input type="checkbox" id="'+id+'" data-testid="'+id+'" name="'+k+'"'+(on(k)?' checked':'')+'> '+esc(f[1])+'</label>';
 if(f[2]==='select')return'<label for="'+id+'">'+esc(f[1])+'<select id="'+id+'" data-testid="'+id+'" name="'+k+'">'+f[3].map(function(o,i){return'<option value="'+o+'"'+(o===v||(!v&&!o)?' selected':'')+'>'+esc(f[4]?f[4][i]:o)+'</option>'}).join('')+'</select></label>';
 return'<label for="'+id+'">'+esc(f[1])+'<input id="'+id+'" data-testid="'+id+'" name="'+k+'" type="'+(f[2]==='number'?'number':'text')+'" value="'+esc(v)+'"></label>'}
function query(form){var out=[];G.forEach(function(g){g[1].forEach(function(f){var el=form.elements[f[0]];if(!el)return;var v=f[2]==='check'?(el.checked?'1':''):el.value.trim();if(v&&!(f[0]==='v'&&v==='1')&&!(f[0]==='tenant'&&v==='1')&&!(f[0]==='security'&&v==='0'))out.push(f[0]+'='+encodeURIComponent(v))})});return out.join('&')}
function link(form){var q=query(form);return location.origin+location.pathname+(q?'?'+q:'')+'#/'}
function page(note){document.title='Settings | SaaS Arcade';
 root.innerHTML='<div class="app" id="app-panel" style="--accent:#111827"><header class="topbar"><a class="btn" id="btn-back" data-testid="btn-back" href="#/">← Arcade</a><span class="appname">Settings</span><span class="spacer"></span></header><main class="main" style="grid-column:1/-1"><form id="panel-form" data-testid="panel-form" class="panel-grid">'+
 G.map(function(g){return'<section class="panel stack"><h3>'+esc(g[0])+'</h3>'+g[1].map(field).join('')+'</section>'}).join('')+
 '</form><div class="panel panel-go"><p class="mono small" id="panel-link" data-testid="panel-link"></p><div class="panel-btns"><button class="btn" type="button" data-panel="copy" id="btn-panel-copy" data-testid="btn-panel-copy">Copy link</button><button class="btn primary" type="button" data-panel="open" id="btn-panel-open" data-testid="btn-panel-open">Open with these settings</button></div></div>'+
 '<div class="panel stack"><h3>Start over</h3>'+(note?'<p class="signin-note" id="panel-note">'+esc(note)+'</p>':'')+'<div class="panel-btns"><button class="btn" type="button" data-panel="apps" id="btn-panel-apps" data-testid="btn-panel-apps">Reset all apps</button><button class="btn" type="button" data-panel="office" id="btn-panel-office" data-testid="btn-panel-office">Clear the Office</button><button class="btn" type="button" data-panel="accounts" id="btn-panel-accounts" data-testid="btn-panel-accounts">Clear accounts and sign out</button><button class="btn danger" type="button" data-panel="all" id="btn-panel-all" data-testid="btn-panel-all">Clear everything for this customer</button></div></div></main></div>';
 show()}
function show(){var f=document.getElementById('panel-form'),l=document.getElementById('panel-link');if(f&&l)l.textContent=link(f)}
function clear(test){var ks=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('arcade:'+TP)===0&&(TP||!/^arcade:t\d+:/.test(k))&&test(k.slice(('arcade:'+TP).length)))ks.push(k)}ks.forEach(function(k){localStorage.removeItem(k)});sessionStorage.clear()}catch(x){}return ks.length}
core.A.ext.screens.push(function(r){if(r.app!=='panel')return false;page();return true});
core.A.ext.gates.unshift(function(r){if(r.app==='panel'){page();return true}return false});

root.addEventListener('change',function(ev){if(ev.target.closest('#panel-form'))show()});
root.addEventListener('input',function(ev){if(ev.target.closest('#panel-form'))show()});
root.addEventListener('click',function(ev){var b=ev.target.closest('[data-panel]');if(!b)return;var a=b.getAttribute('data-panel'),f=document.getElementById('panel-form');
 if(a==='copy'){try{navigator.clipboard.writeText(link(f))}catch(x){}core.toast('Link copied');return}
 if(a==='open'){location.href=link(f);var q=query(f);if((location.search.slice(1))===q)location.reload();return}
 var n=a==='apps'?clear(function(k){return/^[a-z]+:[a-z]+$/.test(k)&&core.byId[k.split(':')[0]]}):a==='office'?clear(function(k){return k.indexOf('office')===0}):a==='accounts'?clear(function(k){return/^(accounts|session|signed-in|locks|tokens|device|passkeys)$/.test(k)}):clear(function(){return true});
 core.send(a==='apps'?'reset-all':'message',null,null,null,a==='apps'?null:{kind:'panel',body:'cleared '+a});
 location.hash='#/panel';page('Done. '+n+' saved '+(n===1?'item was':'items were')+' cleared.')});
});
