(function(){
'use strict';
var A=window.ARCADE,P=A.pools,BASE=Date.UTC(2026,11,1);
var Q=opts(),T=Math.max(1,parseInt(Q.tenant,10)||1),V=Math.max(1,parseInt(Q.v,10)||1),TP=T>1?'t'+T+':':'',API=Q.server?(Q.server==='1'||Q.server==='true'?location.origin:String(Q.server).replace(/\/+$/,''))+'/api':'';
function opts(){var o={},d=window.ARCADE_DEFAULTS||{},s=location.search.slice(1)+'&'+(location.hash.split('?')[1]||'');s.split('&').forEach(function(p){if(!p)return;var i=p.indexOf('='),k=decodeURIComponent(i<0?p:p.slice(0,i)),v=i<0?'1':decodeURIComponent(p.slice(i+1).replace(/\+/g,' '));o[k]=v});for(var k in d)if(!(k in o))o[k]=String(d[k]);return o}
function on(k){var v=Q[k];return v!=null&&v!=='0'&&v!=='false'&&v!=='off'}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var G=['<circle cx="12" cy="12" r="6"/>','<circle cx="12" cy="12" r="6" fill="none" stroke="#fff" stroke-width="3"/>','<path d="M12 5l7 13H5z"/>','<path d="M12 4l8 8-8 8-8-8z"/>','<path d="M12 4l7 4v8l-7 4-7-4V8z"/>','<rect x="6" y="6" width="12" height="12" rx="2"/>','<rect x="5" y="12" width="4" height="7"/><rect x="10" y="6" width="4" height="13"/><rect x="15" y="9" width="4" height="10"/>','<path d="M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z"/>','<path d="M5 17a7 7 0 0114 0z"/>','<circle cx="8" cy="12" r="3.5"/><circle cx="16" cy="12" r="3.5"/>','<rect x="5" y="6" width="14" height="3" rx="1.5"/><rect x="5" y="10.5" width="14" height="3" rx="1.5"/><rect x="5" y="15" width="14" height="3" rx="1.5"/>','<path d="M5 17a7 7 0 0114 0" fill="none" stroke="#fff" stroke-width="3"/>','<path d="M12 4l2.5 5.5L20 12l-5.5 2.5L12 20l-2.5-5.5L4 12l5.5-2.5z"/>','<path d="M6 7l6 5-6 5M12 7l6 5-6 5" fill="none" stroke="#fff" stroke-width="2.5"/>','<circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="16" r="2.5"/><circle cx="16" cy="16" r="2.5"/>','<rect x="4" y="9" width="16" height="6" rx="3"/>','<path d="M6 18V6a12 12 0 0112 12z"/>','<path d="M4 12q4-6 8 0t8 0" fill="none" stroke="#fff" stroke-width="3"/>','<path d="M7 5h4v9h6v4H7z"/>','<path d="M4 18l5-10 5 10z"/><path d="M12 18l4-7 4 7z"/>','<path d="M5 10h4l7-4v12l-7-4H5z"/>'];
var FONTS={'Clean':"'DM Sans',sans-serif",'Serif':"'Playfair Display',Georgia,serif",'Bold':"'Bungee','DM Sans',sans-serif",'Script':"'Caveat','Comic Sans MS',cursive"};
var PAL=['#e11d48','#1d4ed8','#0f766e','#7c3aed','#ea580c','#0f172a','#facc15','#f1f5f9'];
var SHAPES={banner:[300,250],story:[9,16],video:[16,9],audio:[1,1],billboard:[3,1],tv:[16,9],email:[3,1],hero:[16,7],card:[4,3],cover:[16,9],flyer:[3,4],invoice:[3,4]};
var ART={Hills:'<circle cx="150" cy="26" r="12" opacity=".75"/><path d="M0 100V62C30 38 58 40 88 58S152 72 200 44V100z" opacity=".35"/><path d="M0 100V80C40 60 80 66 112 76S172 88 200 70V100z" opacity=".6"/>',Skyline:'<rect x="8" y="48" width="26" height="52" opacity=".4"/><rect x="38" y="24" width="30" height="76" opacity=".65"/><rect x="72" y="58" width="22" height="42" opacity=".4"/><rect x="98" y="34" width="28" height="66" opacity=".65"/><rect x="130" y="52" width="24" height="48" opacity=".4"/><rect x="158" y="18" width="32" height="82" opacity=".65"/><rect x="0" y="94" width="200" height="6" opacity=".8"/>'};
var X={gates:[],screens:[],bar:[],lobbyBar:[],guards:[],after:[],rendered:[]};A.ext=X;
function hook(n){var args=[].slice.call(arguments,1),out='';X[n].forEach(function(f){var r=f.apply(null,args);if(typeof r==='string')out+=r});return out}
function guard(act,c,extra){for(var i=0;i<X.guards.length;i++)if(X.guards[i](act,c,extra))return true;return false}
function after(act,info){X.after.forEach(function(f){try{f(act,info)}catch(x){console.error(x)}})}
var state={},ui={key:'',sort:null,dir:1,q:''},byId={},root=document.getElementById('root');
function hash(s){var h=1779033703^s.length;for(var i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
function rng(seed){var a=hash(seed);return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function iso(o){return new Date(BASE+o*864e5).toISOString().slice(0,10)}
function fmtDate(s){if(!s)return'';var p=s.split('-');return MON[+p[1]-1]+' '+(+p[2])+', '+p[0]}
function money(n){return'$'+Math.round(n).toLocaleString('en-US')}
function fmt(c,v){switch(c.type){case'money':return money(v);case'pct':return v+'%';case'date':return fmtDate(v);case'int':return Number(v).toLocaleString('en-US');default:return v==null?'':String(v)}}
function tone(v){v=String(v);
if(/^(won|paid|active|done|resolved|solved|delivered|approved|completed|succeeded|published|signed|merged|compliant|healthy|connected|current|enabled|online|filled|sent|live|checked)/i.test(v))return'ok';
if(/^(lost|overdue|failed|blocked|critical|refunded|cancelled|rejected|denied|declined|error|non-compliant|expired|disabled|delayed|late|high|stale|closed|needs|major)/i.test(v))return'bad';
if(/^(pending|open|draft|in review|negotiation|scheduled|medium|at risk|awaiting|investigating|paused|in transit|in progress|new|review|under review|notice|listed|running|submitted|booked|away|on hold|monitoring|proposal|maintenance)/i.test(v))return'warn';
return'info'}
/* data */
function release(){var R=window.ARCADE_RELEASES||{},n;for(n=2;n<=V;n++)(R[n]&&R[n].changes||[]).forEach(function(ch){var a=null,e=null;A.apps.forEach(function(x){if(x.id===ch.app)a=x});if(!a)return;if(ch.color)a.color=ch.color;if(ch.dropStat!=null)a.dash.stats.splice(ch.dropStat,1);if(ch.name)a.name=ch.name;if(ch.ent)a.ents.forEach(function(x){if(x.key===ch.ent)e=x});if(!e)return;
if(ch.newLabel)e.newLabel=ch.newLabel;if(ch.label)e.label=ch.label;if(ch.colLabel)e.cols.forEach(function(c){if(Array.isArray(c)&&c[0]===ch.colLabel[0])c[1]=ch.colLabel[1]});if(ch.hook)e.hook=ch.hook;if(ch.hideNav)e.hideNav=true;
if(ch.move){var i=-1;e.cols.forEach(function(c,j){if((Array.isArray(c)?c[0]:c.key)===ch.move[0])i=j});if(i>-1){var c=e.cols.splice(i,1)[0];e.cols.splice(ch.move[1],0,c)}}})}
function norm(){release();A.apps.forEach(function(a,i){byId[a.id]=a;a.glyph=a.glyph==null?i%20:a.glyph;a.ents.forEach(function(e){e.cols=e.cols.map(function(c){var o=Array.isArray(c)?{key:c[0],label:c[1],type:c[2],arg:c[3],hide:!!(c[4]&&c[4].hide)}:c;if(o.type==='font'){o.type='pick';o.arg=Object.keys(FONTS);o.sub='font'}if(o.type==='art'){o.type='pick';o.arg=['Hills','Skyline'];o.sub='art'}return o})})})}
function ent(a,k){for(var i=0;i<a.ents.length;i++)if(a.ents[i].key===k)return a.ents[i]}
function col(e,k){for(var i=0;i<e.cols.length;i++)if(e.cols[i].key===k)return e.cols[i]}
function pk(r,a){return a[Math.floor(r()*a.length)]}
function gen(c,r,i,off){var a=c.arg;switch(c.type){
case'person':return pk(r,P.first)+' '+pk(r,P.last);
case'company':return pk(r,P.pre)+' '+pk(r,P.suf);
case'email':return(pk(r,P.first)+'.'+pk(r,P.last)).toLowerCase()+'@example.com';
case'money':var v=a[0]+r()*(a[1]-a[0]),s=a[1]>5000?50:a[1]>500?10:1;return Math.round(v/s)*s;
case'int':case'pct':return Math.floor(a[0]+r()*(a[1]-a[0]+1));
case'date':return iso(Math.floor(a[0]+r()*(a[1]-a[0])));
case'pick':return pk(r,a);case'color':return pk(r,PAL);
case'code':return a[0]+(a[1]+Math.floor(r()*(a[2]-a[1])));
case'text':var pool=P[a];return pool[(i+off)%pool.length]}return''}
function seed(a,e){var r=rng(a.id+':'+e.key+(T>1?':tenant'+T:'')),offs={},out=[],i,j;
e.cols.forEach(function(c){offs[c.key]=c.type==='text'?Math.floor(r()*P[c.arg].length):0});
for(i=0;i<e.count;i++){var row={id:i+1};for(j=0;j<e.cols.length;j++){var c=e.cols[j];row[c.key]=gen(c,r,i,offs[c.key])}out.push(row)}return out}
function key(a,e){return'arcade:'+TP+a.id+':'+e.key}
function rows(a,e){var k=key(a,e);if(!state[k]){var s=null;try{s=localStorage.getItem(k)}catch(x){}state[k]=s?JSON.parse(s):seed(a,e)}return state[k]}
function persist(a,e){try{localStorage.setItem(key(a,e),JSON.stringify(state[key(a,e)]))}catch(x){}}
function resetApp(a){a.ents.forEach(function(e){delete state[key(a,e)];try{localStorage.removeItem(key(a,e))}catch(x){}})}
function edited(a){try{for(var i=0;i<localStorage.length;i++)if(localStorage.key(i).indexOf('arcade:'+TP+a.id+':')===0)return true}catch(x){}return false}
/* view helpers */
function logo(a,s){return'<span class="logo" style="--c:'+a.color+';--s:'+(s||40)+'px"><svg viewBox="0 0 24 24" aria-hidden="true">'+G[a.glyph]+'</svg></span>'}
function toast(m){if(Q.toasts!=null&&!on('toasts'))return;var t=document.getElementById('toast');t.textContent=m;t.className='show';clearTimeout(toast.t);clearTimeout(toast.u);toast.t=setTimeout(function(){t.className='';toast.u=setTimeout(function(){t.textContent=''},250)},1800)}
function send(act,a,e,id,rec){if(!API)return;var body=JSON.stringify({tenant:T,release:V,app:a?a.id:null,entity:e?e.key:null,action:act,id:id==null?null:id,record:rec||null,at:new Date().toISOString()});try{fetch(API+'/events',{method:'POST',headers:{'content-type':'application/json'},body:body,keepalive:true}).catch(function(){})}catch(x){}}
function signKey(){return'arcade:'+TP+'signed-in'}
function signedIn(){try{return!!localStorage.getItem(signKey())}catch(x){return!!signedIn.m}}
function signinHTML(err,a){document.title='Sign in | '+a.name;root.innerHTML='<div class="lobby signin app-signin" style="--brand:'+a.color+'"><a class="btn signin-back" id="btn-back" data-testid="btn-back" href="#/">← Arcade</a><form class="signin-card" id="signin-form" data-testid="signin-form"><h1 class="signin-brand">'+logo(a,36)+esc(a.name)+'</h1><p>Sign in to continue.</p>'+(err?'<div class="signin-err" id="signin-error" role="alert">'+esc(err)+'</div>':'')+'<label for="signin-email">Email<input id="signin-email" data-testid="signin-email" name="email" type="email" autocomplete="username" value="'+esc(signinHTML.email||'')+'"></label><label for="signin-password">Password<input id="signin-password" data-testid="signin-password" name="password" type="password" autocomplete="current-password"></label><button class="btn primary" id="btn-signin" data-testid="btn-signin" type="submit">Sign in</button><p class="signin-hint">Any email works. The password is <b>arcade</b>.</p></form></div>';var f=document.getElementById(signinHTML.email?'signin-password':'signin-email');if(f)f.focus()}
function signoutHTML(){return on('signin')?'<button class="btn" id="btn-signout" data-testid="btn-signout" data-act="signout">Sign out</button>':''}
function parse(){var h=location.hash.split('?')[0].replace(/^#\/?/,'').split('/').filter(Boolean);return{app:h[0],screen:h[1],id:h[2]}}
function match(r,f){for(var k in f){var neg=k[0]==='!',fk=neg?k.slice(1):k,v=f[k],arr=Array.isArray(v)?v:[v],hit=arr.indexOf(r[fk])>-1;if(neg?hit:!hit)return false}return true}
function cell(c,v){if(c.type==='color')return'<span class="swatch" style="background:'+esc(v)+'"></span>'+esc(v);return c.type==='pick'?'<span class="pill t-'+tone(v)+'">'+esc(v)+'</span>':esc(fmt(c,v))}
function vcols(e){return e.cols.filter(function(c){return!c.hide})}
function lum(h){var n=parseInt(String(h).slice(1),16)||0,r=n>>16&255,g=n>>8&255,b=n&255;return(.2126*r+.7152*g+.0722*b)/255}
function previewHTML(e,vals,mini){var v=e.visual,get=function(f){var c=col(e,f);return c?fmt(c,vals[f]):''},shape=v.shapes?(v.shapes[vals[v.shapeBy]]||'banner'):v.shape,d=SHAPES[shape],ratio=d[0]/d[1],bg=vals[v.bg]||PAL[0],fg=lum(bg)>.6?'#111827':'#ffffff',font=FONTS[vals[v.font]]||FONTS.Clean,wide=ratio>=1.6,w=mini?(ratio<.8?30:ratio<1.3?44:64)+'px':(ratio<1.6?(ratio<.8?'130px':'200px'):'340px');
return'<div class="vis '+(wide?'wide':'tall')+(mini?' mini':'')+'" data-shape="'+shape+'" style="aspect-ratio:'+d[0]+'/'+d[1]+';width:'+w+';background:'+esc(bg)+';color:'+fg+';font-family:'+font+'"><div class="vis-text"><div class="vis-h">'+esc(get(v.head))+'</div>'+(v.body?'<div class="vis-b">'+esc(get(v.body))+'</div>':'')+'</div><svg class="vis-art" viewBox="0 0 200 100" preserveAspectRatio="xMaxYMax meet" fill="currentColor" aria-hidden="true">'+ART[vals[v.art]==='Skyline'?'Skyline':'Hills']+'</svg>'+'</div>'}
function rowHTML(a,e,r,lim){var h='#/'+a.id+'/'+e.key+'/'+r.id;return'<tr data-href="'+h+'" data-row-id="'+r.id+'">'+vcols(e).slice(0,lim||99).map(function(c,i){return'<td'+(i?'':' class="first"')+'>'+(i||!e.visual?cell(c,r[c.key]):'<span class="tc">'+previewHTML(e,r,true)+'<span>'+cell(c,r[c.key])+'</span></span>')+'</td>'}).join('')+'</tr>'}
function tableHTML(a,e,rs,lim,sortable){var cs=vcols(e).slice(0,lim||99);return'<div class="tscroll"><table id="tbl-'+e.key+'"><thead><tr>'+cs.map(function(c){var m=sortable&&ui.sort===c.key?(ui.dir>0?' ▲':' ▼'):'';return'<th'+(sortable?' data-sort="'+c.key+'"':'')+'>'+esc(c.label)+m+'</th>'}).join('')+'</tr></thead><tbody>'+rs.map(function(r){return rowHTML(a,e,r,lim)}).join('')+'</tbody></table></div>'}
function stat(a,s){var e=ent(a,s[1]),rs=rows(a,e).filter(function(r){return!s[4]||match(r,s[4])});if(s[2]==='count')return String(rs.length);
var sum=rs.reduce(function(t,r){return t+Number(r[s[3]]||0)},0),v=s[2]==='sum'?sum:(rs.length?sum/rs.length:0),t=col(e,s[3]).type;
return t==='money'?money(v):t==='pct'?Math.round(v)+'%':Math.round(v).toLocaleString('en-US')}
function dashHTML(a){var d=a.dash,ch=d.chart,ce=ent(a,ch.entity),c=col(ce,ch.by),rs=rows(a,ce),cnt=c.arg.map(function(o){return rs.filter(function(r){return r[c.key]===o}).length}),mx=Math.max.apply(null,cnt.concat([1])),re=ent(a,d.recent);
return'<div class="page-head"><h2>Dashboard</h2></div><div class="tiles" id="tiles">'+d.stats.map(function(s,i){return'<div class="tile" id="tile-'+i+'"><div class="lbl">'+esc(s[0])+'</div><div class="val">'+stat(a,s)+'</div></div>'}).join('')+'</div>'+
'<div class="two"><div class="panel" id="panel-chart"><h3>'+esc(ch.title)+'</h3><div class="bars">'+c.arg.map(function(o,i){return'<div class="bar"><span>'+esc(o)+'</span><span class="track"><span class="fill" style="display:block;width:'+Math.round(cnt[i]/mx*100)+'%"></span></span><span class="n">'+cnt[i]+'</span></div>'}).join('')+'</div></div>'+
'<div class="panel" id="panel-recent"><h3>Recent '+esc(re.label.toLowerCase())+'</h3>'+tableHTML(a,re,rows(a,re).slice(0,6),4,false)+'</div></div>'}
function visible(a,e){var rs=rows(a,e).slice(),q=ui.q.toLowerCase();
if(q)rs=rs.filter(function(r){return e.cols.some(function(c){return fmt(c,r[c.key]).toLowerCase().indexOf(q)>-1})});
if(ui.sort)rs.sort(function(x,y){var u=x[ui.sort],v=y[ui.sort];return(u>v?1:u<v?-1:0)*ui.dir});return rs}
function cardHTML(a,e,r){var g=e.group,o=vcols(e).filter(function(c){return c.key!==g}),h='#/'+a.id+'/'+e.key+'/'+r.id,t='<b>'+esc(r[o[0].key])+'</b>'+o.slice(1,3).map(function(c){return'<small>'+esc(fmt(c,r[c.key]))+'</small>'}).join('');
return'<a class="card'+(e.visual?' has-thumb':'')+'" draggable="true" href="'+h+'" data-row-id="'+r.id+'">'+(e.visual?previewHTML(e,r,true)+'<span>'+t+'</span>':t)+'</a>'}
function boardHTML(a,e,rs){var g=col(e,e.group);return'<div class="board" id="board-'+e.key+'">'+g.arg.map(function(o){var it=rs.filter(function(r){return r[g.key]===o});return'<div class="col" data-opt="'+esc(o)+'"><h4>'+esc(o)+'<span>'+it.length+'</span></h4>'+it.map(function(r){return cardHTML(a,e,r)}).join('')+'</div>'}).join('')+'</div>'}
function listArea(a,e){var rs=visible(a,e);return(e.view==='board'?boardHTML(a,e,rs):tableHTML(a,e,rs,0,true))+'<div class="count">'+rs.length+' '+esc(e.label.toLowerCase())+'</div>'}
function drawerHTML(a,e,id){var isNew=id==='new',row=null,back='#/'+a.id+'/'+e.key;
if(isNew){row={};e.cols.forEach(function(c){row[c.key]=c.type==='pick'?c.arg[0]:c.type==='date'?iso(0):(c.type==='money'||c.type==='int'||c.type==='pct')?0:''})}
else row=rows(a,e).filter(function(r){return String(r.id)===id})[0];
if(!row)return'';
var f=e.cols.map(function(c,ci){var v=row[c.key],i='id="f-'+c.key+'" name="'+c.key+'"',inp;
if(c.type==='pick')inp='<select '+i+'>'+c.arg.map(function(o){return'<option'+(o===v?' selected':'')+'>'+esc(o)+'</option>'}).join('')+'</select>';
else inp='<input '+i+' type="'+(c.type==='date'?'date':c.type==='color'?'color':(c.type==='money'||c.type==='int'||c.type==='pct')?'number':'text')+'" value="'+esc(v)+'">'+(c.type==='color'?'<span class="sw-row">'+PAL.map(function(p){return'<button type="button" class="sw" data-act="swatch" data-for="f-'+c.key+'" data-val="'+p+'" style="background:'+p+'" aria-label="'+p+'"></button>'}).join('')+'</span>':'');
return(c.hide&&(ci===0||!e.cols[ci-1].hide)?'<div class="sep-l">Look and feel</div>':'')+'<label for="f-'+c.key+'">'+esc(c.label)+inp+'</label>'}).join('');
return'<a class="scrim" href="'+back+'" aria-label="Close"></a><aside class="drawer" id="drawer"><header><h3>'+(isNew?'New '+esc(e.one):esc(e.one)+' #'+row.id)+'</h3><a class="x" href="'+back+'" id="btn-close" aria-label="Close">×</a></header><form id="record-form" data-id="'+(isNew?'':row.id)+'">'+(e.visual?'<div id="vis-prev" class="vis-wrap">'+previewHTML(e,row)+'</div>':'')+f+'</form><footer><button class="btn primary" id="btn-save" type="submit" form="record-form">Save</button><a class="btn" id="btn-cancel" href="'+back+'">Cancel</a><span class="spacer"></span>'+(isNew?'':'<button class="btn danger" id="btn-delete" type="button" data-act="delete">Delete</button>')+'</footer></aside>'}
function lobby(){document.title='SaaS Arcade: Automation playground for agents';
root.innerHTML='<div class="lobby"><div class="lobby-in"><div class="lobby-head"><div><h1>SaaS Arcade</h1><p class="lobby-sub" id="lobby-sub">Automation playground for agents</p><p>Break realistic SaaS apps on purpose, publish releases on cue, count every write in server mode, and prove your automation before it touches a real customer.</p></div><div class="lobby-actions"><span data-demi data-demi-as="help"></span><button class="btn-coin" id="btn-reset-all" data-act="reset-all">Reset all apps</button>'+signoutHTML()+hook('lobbyBar')+'</div></div><div class="grid" id="lobby-grid">'+
A.apps.map(function(a){return'<a class="cab" id="card-'+a.id+'" data-testid="card-'+a.id+'" href="#/'+a.id+'" style="--c:'+a.color+'"><div class="cab-top"></div><div class="cab-body">'+logo(a,44)+'<div><div class="cab-cat">'+esc(a.cat)+'</div><div class="cab-name">'+esc(a.name)+'</div></div><div class="cab-blurb">'+esc(a.blurb)+'</div><div class="cab-foot"><span class="cab-left">'+(a.ents.some(function(e){return e.visual})?'<span class="cab-vis" title="Has a visual editor" aria-label="Has a visual editor"><svg viewBox="0 0 25 20" aria-hidden="true"><rect x="1" y="1" width="23" height="18" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="7" r="2" fill="currentColor"/><path d="M2 17l6.2-6 4 4 3.2-3L23 16.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg></span>':'')+'<span class="cab-edited">'+(edited(a)?'● edited':'')+'</span></span><span class="cab-play">PLAY</span></div></div></a>'}).join('')+'</div></div></div>'}
function shell(a,screen,e,id){document.title=a.name+' | SaaS Arcade';
if(ui.key!==a.id+screen){ui={key:a.id+screen,sort:null,dir:1,q:''}}
var nav='<a id="nav-dashboard" data-testid="nav-dashboard" href="#/'+a.id+'/dashboard" class="'+(screen==='dashboard'?'on':'')+'">Dashboard</a><div class="sep">Workspace</div>'+a.ents.filter(function(x){return!x.hideNav}).map(function(x){var hk=x.hook||'nav-'+x.key;return'<a id="'+hk+'" data-testid="'+hk+'" href="#/'+a.id+'/'+x.key+'" class="'+(screen===x.key?'on':'')+'">'+esc(x.label)+'</a>'}).join('');
var main;
if(!e)main=dashHTML(a);
else main='<div class="page-head"><h2>'+esc(e.label)+(a.id==='pm'&&e.key==='tasks'?'<span data-demi="edit-task" data-demos="edit-task" data-demi-as="help"></span>':'')+'</h2><input class="search" id="search-'+e.key+'" type="search" placeholder="Search '+esc(e.label.toLowerCase())+'" value="'+esc(ui.q)+'"><a class="btn primary" id="btn-new-'+e.key+'" data-testid="btn-new-'+e.key+'" href="#/'+a.id+'/'+e.key+'/new">+ '+esc(e.newLabel||'New '+e.one.toLowerCase())+'</a></div><div id="list-area">'+listArea(a,e)+'</div>'+(id?drawerHTML(a,e,id):'');
root.innerHTML='<div class="app" style="--accent:'+a.color+'" id="app-'+a.id+'"><header class="topbar"><a class="btn" id="btn-back" data-testid="btn-back" href="#/">← Arcade</a>'+logo(a,32)+'<span class="appname">'+esc(a.name)+'</span><span class="spacer"></span><button class="btn primary" id="btn-reset-app" data-testid="btn-reset-app" data-act="reset">Reset demo data</button>'+signoutHTML()+hook('bar',a)+'<span class="avatar" title="Demo user">DU</span></header><nav class="side">'+nav+'</nav><main class="main" id="main">'+main+'</main></div>';
if(id){var f=root.querySelector('#drawer input,#drawer select');if(f)f.focus()}}
function render(){draw();X.rendered.forEach(function(f){try{f(parse())}catch(x){console.error(x)}})}
function draw(){var p=parse(),i;for(i=0;i<X.gates.length;i++)if(X.gates[i](p))return;if(on('signin')&&!signedIn()&&byId[p.app]){signinHTML(render.err,byId[p.app]);render.err='';return}for(i=0;i<X.screens.length;i++)if(X.screens[i](p))return;var a=byId[p.app];if(!a){lobby();return}var s=p.screen||'dashboard',e=s==='dashboard'?null:ent(a,s);if(s!=='dashboard'&&!e){s='dashboard'}shell(a,s,e,e?p.id:null)}
function cur(){var p=parse(),a=byId[p.app];return{a:a,e:a&&p.screen?ent(a,p.screen):null,p:p}}
function paint(){var c=cur();if(!c.e)return;document.getElementById('list-area').innerHTML=listArea(c.a,c.e)}
root.addEventListener('click',function(ev){var t=ev.target,c=cur(),el;
if((el=t.closest('th[data-sort]'))){var k=el.getAttribute('data-sort');ui.dir=ui.sort===k?-ui.dir:1;ui.sort=k;paint();return}
if((el=t.closest('[data-act]'))){var act=el.getAttribute('data-act');if(act==='swatch'){var si=document.getElementById(el.getAttribute('data-for'));si.value=el.getAttribute('data-val');livePreview({target:si});return}
if(act==='signout'){try{localStorage.removeItem(signKey())}catch(x){}signedIn.m=false;send('signout');render();return}
if(act==='reset'){if(guard('reset',c))return;resetApp(c.a);send('reset',c.a);after('reset',{a:c.a});ui.q='';ui.sort=null;render();toast(c.a.name+' reset to its starting data');return}
if(act==='reset-all'){if(guard('reset-all',c))return;A.apps.forEach(resetApp);send('reset-all');after('reset-all',{});render();toast('All apps reset');return}
if(act==='delete'){if(guard('delete',c))return;if(!el.classList.contains('armed')){el.classList.add('armed');el.textContent='Click again to delete';return}
var id=c.p.id;state[key(c.a,c.e)]=rows(c.a,c.e).filter(function(r){return String(r.id)!==id});persist(c.a,c.e);send('delete',c.a,c.e,Number(id));after('delete',{a:c.a,e:c.e,id:Number(id)});toast('Deleted');location.hash='#/'+c.a.id+'/'+c.e.key;return}}
if((el=t.closest('tr[data-href]'))&&!t.closest('a')){location.hash=el.getAttribute('data-href')}});
function livePreview(ev){var f=ev.target.closest&&ev.target.closest('#record-form');if(!f)return;var c=cur();if(!c.e||!c.e.visual)return;var vals={};c.e.cols.forEach(function(k){vals[k.key]=f.elements[k.key].value});document.getElementById('vis-prev').innerHTML=previewHTML(c.e,vals)}
root.addEventListener('input',function(ev){if(ev.target.classList.contains('search')){ui.q=ev.target.value;paint();return}livePreview(ev)});
root.addEventListener('change',livePreview);
root.addEventListener('submit',function(ev){ev.preventDefault();if(ev.target.id==='signin-form'){var em=ev.target.elements.email.value.trim(),pw=ev.target.elements.password.value;signinHTML.email=em;if(!/^[^@\s]+@[^@\s]+$/.test(em)){render.err='Enter your email.'}else if(pw!=='arcade'){render.err='That password isn\'t right.'}else{try{localStorage.setItem(signKey(),em)}catch(x){}signedIn.m=true;signinHTML.email='';send('signin')}render();return}var c=cur(),f=ev.target,list=rows(c.a,c.e),id=f.getAttribute('data-id'),rec,first=c.e.cols[0];
if(!f.elements[first.key].value.trim()){toast(first.label+' is required');return}
if(guard(id?'update':'create',c))return;
if(id){rec=list.filter(function(r){return String(r.id)===id})[0]}else{rec={id:list.reduce(function(m,r){return Math.max(m,r.id)},0)+1};list.unshift(rec)}
c.e.cols.forEach(function(k){var v=f.elements[k.key].value;rec[k.key]=(k.type==='money'||k.type==='int'||k.type==='pct')?Number(v||0):v});
persist(c.a,c.e);send(id?'update':'create',c.a,c.e,rec.id,rec);after(id?'update':'create',{a:c.a,e:c.e,id:rec.id,rec:rec});toast('Saved');location.hash='#/'+c.a.id+'/'+c.e.key});
var dragId=null;
root.addEventListener('dragstart',function(ev){var el=ev.target.closest&&ev.target.closest('.card');if(el){dragId=el.getAttribute('data-row-id');try{ev.dataTransfer.setData('text/plain',dragId)}catch(x){}}});
root.addEventListener('dragover',function(ev){var el=ev.target.closest('.col');if(el&&dragId){ev.preventDefault();el.classList.add('over')}});
root.addEventListener('dragleave',function(ev){var el=ev.target.closest('.col');if(el)el.classList.remove('over')});
root.addEventListener('drop',function(ev){var el=ev.target.closest('.col'),c=cur();if(!el||!dragId||!c.e)return;ev.preventDefault();
var r=rows(c.a,c.e).filter(function(x){return String(x.id)===dragId})[0];if(r&&guard('update',c)){dragId=null;return}if(r){r[c.e.group]=el.getAttribute('data-opt');persist(c.a,c.e);send('update',c.a,c.e,r.id,r);after('update',{a:c.a,e:c.e,id:r.id,rec:r});paint()}dragId=null});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){var c=cur();if(c.p.id&&c.e)location.hash='#/'+c.a.id+'/'+c.e.key}});
window.addEventListener('hashchange',render);
var H=document.documentElement;if(V>1)H.setAttribute('data-arcade-release',V);if(T>1)H.setAttribute('data-arcade-tenant',T);
if(on('test')){H.classList.add('arcade-test');(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){H.setAttribute('data-arcade-ready','1')})}
A.core={forget:function(){for(var k in state)delete state[k]},API:API,A:A,P:P,Q:Q,on:on,T:T,TP:TP,V:V,BASE:BASE,esc:esc,toast:toast,send:send,render:render,root:root,iso:iso,fmtDate:fmtDate,money:money,rng:rng,hash:hash,byId:byId,rows:rows,persist:persist,parse:parse,cur:cur,signedIn:signedIn,signKey:signKey,logo:logo,guard:guard,after:after};
(window.ARCADE_EXT||[]).forEach(function(f){f(A.core)});
norm();render();
})();
