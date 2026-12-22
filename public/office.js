(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
'use strict';
var esc=core.esc,Q=core.Q,on=core.on,TP=core.TP,root=core.root;
var KEY='arcade:'+TP+'office',ME='arcade:'+TP+'office-me';
var TOOLS=[['mail','Mail'],['phone','Phone'],['wallet','Wallet'],['calendar','Calendar'],['files','Files']];
var PEOPLE=[
 {key:'alex',name:'Alex Rivera',email:'alex@example.com',phone:'+1 (415) 555-0101',role:'Admin'},
 {key:'jordan',name:'Jordan Chen',email:'jordan@example.com',phone:'+1 (415) 555-0102',role:'Staff'},
 {key:'taylor',name:'Taylor Patel',email:'taylor@example.com',phone:'+1 (415) 555-0103',role:'Contractor'},
 {key:'casey',name:'Casey Brooks',email:'casey@example.com',phone:'+1 (415) 555-0104',role:'Customer'}
];
var CARDS=[
 ['Visa','4242 4242 4242 4242','Succeeds'],
 ['Visa','4000 0000 0000 0002','Declined'],
 ['Visa','4000 0000 0000 9995','Declined: not enough money'],
 ['Visa','4000 0025 0000 3155','Asks for the bank check'],
 ['Mastercard','5555 5555 5555 4444','Succeeds'],
 ['Amex','3782 822463 10005','Succeeds']
];
var FILES=[
 ['invoice-1042.csv','text/csv','Item,Qty,Price\nSteel brackets,40,2.50\nPacking tape,12,4.00\nTotal,,148.00\n'],
 ['contract-draft.txt','text/plain','SERVICE AGREEMENT (SAMPLE)\n\nThis is made-up text for testing uploads.\n'],
 ['logo.svg','image/svg+xml','<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="12" fill="#3b6fd8"/><circle cx="32" cy="32" r="14" fill="#fff"/></svg>'],
 ['contacts.csv','text/csv','Name,Email\nAlex Rivera,alex@example.com\nJordan Chen,jordan@example.com\n']
];

function load(){var d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch(x){}if(!d||!d.items){d={seq:0,items:[]};seed(d)}return d}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(x){}}
function seed(d){PEOPLE.forEach(function(p){
 push(d,{kind:'mail',to:p.email,from:'SaaS Arcade <hello@example.com>',subject:'Welcome to your office',body:'Hi '+p.name.split(' ')[0]+',\n\nThis is your pretend office. Codes, receipts and invites from every app land here.\n\nMail holds email, Phone holds texts, sign-in codes and approvals, and Wallet holds test cards.',read:false});
 push(d,{kind:'event',to:p.email,from:'Pipeline CRM',subject:'Quarterly review',when:core.iso(3)+' 10:00',status:'pending'});
});d.seeded=true}
function push(d,item){d.seq+=1;item.n=d.seq;item.at=stamp(d.seq);d.items.push(item);return item}
function stamp(n){var t=on('test')?core.BASE+9*36e5+n*6e4:Date.now();return new Date(t).toISOString()}
function clock(iso){var d=new Date(iso),h=d.getUTCHours(),m=d.getUTCMinutes();if(!on('test')){h=d.getHours();m=d.getMinutes()}return((h%12)||12)+':'+(m<10?'0':'')+m+(h<12?' AM':' PM')}
function person(k){for(var i=0;i<PEOPLE.length;i++)if(PEOPLE[i].key===k||PEOPLE[i].email===k)return PEOPLE[i];return null}
function addPerson(p){var have=person(p.email);if(have)return have;p.key=p.key||p.email.split('@')[0].replace(/[^a-z0-9]/gi,'').toLowerCase()+PEOPLE.length;PEOPLE.push(p);return p}
function me(){var e=null;try{e=localStorage.getItem(core.signKey())}catch(x){}var p=e&&person(e);if(p)return p;try{p=person(localStorage.getItem(ME))}catch(x){}return p||PEOPLE[0]}
function mine(p,kind){return load().items.filter(function(i){return i.to===p.email&&(!kind||kind.indexOf(i.kind)>-1)}).reverse()}
function unread(p){return load().items.filter(function(i){return i.to===p.email&&!i.read&&i.kind!=='event'}).length}

/* sending */
function send(item){var d=load();item=push(d,item);item.read=false;save(d);
 core.send('message',null,null,null,item);
 if(item.to===me().email)banner(item);
 refresh();return item}
function sendCode(to,via,from,purpose){var code=String(100000+Math.floor(Math.random()*900000));if(on('test'))code=String(100000+core.hash(to+purpose+load().seq)%900000);
 var p=person(to)||{email:to,name:to};
 if(via==='sms')send({kind:'sms',to:p.email,from:from,body:'Your '+from+' code is '+code+'. It expires in 10 minutes.',code:code});
 else send({kind:'mail',to:p.email,from:from+' <no-reply@example.com>',subject:'Your '+from+' code: '+code,body:'Your code is '+code+'.\n\nEnter it to '+purpose+'. It expires in 10 minutes. If you didn\'t ask for this, ignore this email.',code:code});
 return code}
function approval(to,from,what){return send({kind:'push',to:to,from:from,body:what,status:'pending'})}
function setItem(n,patch,quiet){var d=load();d.items.forEach(function(i){if(i.n===n)for(var k in patch)i[k]=patch[k]});save(d);if(!quiet)refresh()}
function item(n){var r=null;load().items.forEach(function(i){if(i.n===n)r=i});return r}

/* authenticator */
var B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function secret(p){var r=core.rng('totp:'+TP+p.email),s='';for(var i=0;i<32;i++)s+=B32[Math.floor(r()*32)];return s}
function b32bytes(s){var bits='',out=[],i;for(i=0;i<s.length;i++){var v=B32.indexOf(s[i]);if(v<0)continue;bits+=('00000'+v.toString(2)).slice(-5)}for(i=0;i+8<=bits.length;i+=8)out.push(parseInt(bits.slice(i,i+8),2));return out}
function sha1(bytes){var h0=0x67452301,h1=0xEFCDAB89,h2=0x98BADCFE,h3=0x10325476,h4=0xC3D2E1F0,ml=bytes.length*8,m=bytes.slice(),i,j;m.push(0x80);while(m.length%64!==56)m.push(0);for(i=7;i>=0;i--)m.push(i>3?0:(ml>>>(i*8))&255);
 var w=new Array(80);for(i=0;i<m.length;i+=64){for(j=0;j<16;j++)w[j]=(m[i+4*j]<<24)|(m[i+4*j+1]<<16)|(m[i+4*j+2]<<8)|m[i+4*j+3];for(j=16;j<80;j++){var x=w[j-3]^w[j-8]^w[j-14]^w[j-16];w[j]=(x<<1)|(x>>>31)}
 var a=h0,b=h1,c=h2,d=h3,e=h4;for(j=0;j<80;j++){var f,k;if(j<20){f=(b&c)|(~b&d);k=0x5A827999}else if(j<40){f=b^c^d;k=0x6ED9EBA1}else if(j<60){f=(b&c)|(b&d)|(c&d);k=0x8F1BBCDC}else{f=b^c^d;k=0xCA62C1D6}var t=(((a<<5)|(a>>>27))+f+e+k+w[j])|0;e=d;d=c;c=(b<<30)|(b>>>2);b=a;a=t}
 h0=(h0+a)|0;h1=(h1+b)|0;h2=(h2+c)|0;h3=(h3+d)|0;h4=(h4+e)|0}
 var out=[];[h0,h1,h2,h3,h4].forEach(function(h){out.push((h>>>24)&255,(h>>>16)&255,(h>>>8)&255,h&255)});return out}
function hmac(key,msg){if(key.length>64)key=sha1(key);while(key.length<64)key.push(0);var o=key.map(function(b){return b^0x5c}),ip=key.map(function(b){return b^0x36});return sha1(o.concat(sha1(ip.concat(msg))))}
function now(){return on('test')?core.BASE+9*36e5:Date.now()}
function totp(p,at){var c=Math.floor((at||now())/30000),msg=[0,0,0,0,(c>>>24)&255,(c>>>16)&255,(c>>>8)&255,c&255],h=hmac(b32bytes(secret(p)),msg),o=h[19]&15;
 var v=((h[o]&127)<<24)|(h[o+1]<<16)|(h[o+2]<<8)|h[o+3];return('000000'+(v%1e6)).slice(-6)}
function totpOk(p,code){code=String(code||'').replace(/\s/g,'');var t=now();return[-1,0,1].some(function(s){return totp(p,t+s*30000)===code})}
function otpauth(p){return'otpauth://totp/SaaS%20Arcade:'+encodeURIComponent(p.email)+'?secret='+secret(p)+'&issuer=SaaS%20Arcade&period=30&digits=6'}

/* banner */
function bannerOn(){if(Q.notify!=null)return on('notify')&&Q.notify!=='quiet';return on('office')}
function banner(i){if(!bannerOn())return;var box=document.getElementById('arcade-notify');if(!box){box=document.createElement('div');box.id='arcade-notify';box.setAttribute('aria-live','polite');document.body.appendChild(box)}
 var title=i.kind==='sms'?'Text from '+i.from:i.kind==='push'?'Sign-in request':i.kind==='event'?'Invite: '+i.subject:'Email: '+i.subject;
 var body=i.kind==='mail'?(i.code?'Your code is '+i.code:''):i.body||'';
 var el=document.createElement('a');el.className='notif';el.href='#/office/'+person(i.to).key+'/'+tool(i)+'/'+i.n;el.setAttribute('data-testid','notify');el.setAttribute('data-n',i.n);if(i.code)el.setAttribute('data-code',i.code);
 el.innerHTML='<b>'+esc(title)+'</b>'+(body?'<span>'+esc(body)+'</span>':'');box.appendChild(el);
 setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},6000)}
var CLEAR={mail:['mail'],phone:['sms','push'],calendar:['event'],files:['file']};
function tool(i){return i.kind==='mail'?'mail':i.kind==='event'?'calendar':'phone'}

/* screens */
function shell(p,t,main){document.title='Office | SaaS Arcade';
 var nav=TOOLS.map(function(x){var n=x[0]==='mail'?mine(p,['mail']).filter(function(i){return!i.read}).length:x[0]==='phone'?mine(p,['sms','push']).filter(function(i){return!i.read}).length:0;
  return'<a id="nav-office-'+x[0]+'" data-testid="nav-office-'+x[0]+'" href="#/office/'+p.key+'/'+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+(n?' <span class="badge">'+n+'</span>':'')+'</a>'}).join('');
 var who='<select id="office-person" data-testid="office-person" aria-label="Whose office">'+PEOPLE.map(function(x){return'<option value="'+x.key+'"'+(x.key===p.key?' selected':'')+'>'+esc(x.name)+' ('+esc(x.role)+')</option>'}).join('')+'</select>';
 root.innerHTML='<div class="app office" style="--accent:#0f766e" id="app-office"><header class="topbar"><a class="btn" id="btn-back" data-testid="btn-back" href="#/">← Arcade</a><span class="logo" style="--c:#0f766e;--s:32px"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="7" width="14" height="11" rx="2"/><rect x="9" y="4" width="6" height="4" rx="1"/></svg></span><span class="appname">Office</span><span class="spacer"></span>'+(CLEAR[t]?'<button class="btn" type="button" id="btn-office-clear" data-testid="btn-office-clear" data-office="clear" data-tool="'+t+'" data-person="'+p.key+'">Clear '+TOOLS.filter(function(x){return x[0]===t})[0][1]+'</button>':'')+who+'</header><nav class="side"><div class="sep">'+esc(p.name)+'</div>'+nav+'</nav><main class="main" id="main">'+main+'</main></div>'}
function mail(p,n){var list=mine(p,['mail']),open=n&&item(n);if(open&&!open.read){setItem(n,{read:true},true);open.read=true;list.forEach(function(i){if(i.n===n)i.read=true})}
 var rows=list.map(function(i){return'<a class="mrow'+(i.read?'':' unread')+(open&&open.n===i.n?' on':'')+'" href="#/office/'+p.key+'/mail/'+i.n+'" data-testid="mail-'+i.n+'"><b>'+esc(i.from.replace(/\s*<.*>/,''))+'</b><span>'+esc(i.subject)+'</span><small>'+clock(i.at)+'</small></a>'}).join('')||'<p class="empty">No email yet.</p>';
 var read=open?'<article class="panel mread" id="mail-open"><h3>'+esc(open.subject)+'</h3><p class="muted">From '+esc(open.from)+' · To '+esc(open.to)+' · '+clock(open.at)+'</p>'+(open.html?htmlFrame(open.html):'<div class="mbody">'+linkify(open.body)+'</div>')+(open.code?'<p class="code" data-testid="mail-code" data-code="'+open.code+'">'+open.code+'</p>':'')+(open.link?'<p><a class="btn primary" data-testid="mail-link" href="'+esc(open.link)+'">'+esc(open.linkText||'Open link')+'</a></p>':'')+'</article>':'';
 return'<div class="page-head"><h2>Mail</h2><span class="muted">'+esc(p.email)+'</span></div><div class="mail-grid"><div class="panel mlist" id="mail-list">'+rows+'</div>'+read+'</div>'}
function linkify(t){return esc(t).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\n/g,'<br>')}
function htmlFrame(h){return'<iframe class="mhtml" id="mail-html" data-testid="mail-html" title="Email" sandbox="allow-popups allow-popups-to-escape-sandbox" srcdoc="'+esc('<!DOCTYPE html><html><head><meta charset="utf-8"><base target="_blank"><style>body{font:14px system-ui,sans-serif;margin:0;padding:4px;word-wrap:break-word}img{max-width:100%}</style></head><body>'+h+'</body></html>')+'"></iframe>'}
function phone(p,n){var tab=Q.phonetab||phone.tab||'messages',sms=mine(p,['sms']),push=mine(p,['push']);
 mine(p,['sms','push']).forEach(function(i){if(!i.read)setItem(i.n,{read:true},true)});
 var tabs='<div class="ph-tabs">'+[['messages','Messages'],['auth','Authenticator'],['approvals','Approvals']].map(function(x){return'<button type="button" data-office="tab" data-tab="'+x[0]+'" id="ph-tab-'+x[0]+'" data-testid="ph-tab-'+x[0]+'" class="'+(tab===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>';
 var body;
 if(tab==='auth'){var left=30-Math.floor(now()/1000)%30;body='<div class="ph-auth"><div class="ph-acct">SaaS Arcade<br><small>'+esc(p.email)+'</small></div><div class="ph-code" id="totp-code" data-testid="totp-code" data-code="'+totp(p)+'">'+totp(p).replace(/(\d{3})/,'$1 ')+'</div><div class="ph-left" id="totp-left">'+(on('test')?'':left+'s')+'</div><details><summary>Set up on another device</summary><p class="mono" data-testid="totp-secret">'+secret(p)+'</p><p class="mono small" data-testid="totp-uri">'+esc(otpauth(p))+'</p></details></div>'}
 else if(tab==='approvals')body=push.map(function(i){return'<div class="ph-push" data-testid="push-'+i.n+'"><b>'+esc(i.from)+'</b><span>'+esc(i.body)+'</span>'+(i.status==='pending'?'<div class="ph-btns"><button class="btn" data-office="deny" data-n="'+i.n+'" data-testid="btn-deny">Deny</button><button class="btn primary" data-office="approve" data-n="'+i.n+'" data-testid="btn-approve">Approve</button></div>':'<small>'+(i.status==='approved'?'Approved':'Denied')+'</small>')+'</div>'}).join('')||'<p class="empty">No requests.</p>';
 else body=sms.map(function(i){return'<div class="ph-sms'+(n&&i.n===n?' on':'')+'" data-testid="sms-'+i.n+'"'+(i.code?' data-code="'+i.code+'"':'')+'><small>'+esc(i.from)+' · '+clock(i.at)+'</small><span>'+esc(i.body)+'</span></div>'}).join('')||'<p class="empty">No messages.</p>';
 return'<div class="page-head"><h2>Phone</h2><span class="muted">'+esc(p.phone||'')+'</span></div><div class="phone" id="phone"><div class="ph-notch"></div>'+tabs+'<div class="ph-body" id="ph-body">'+body+'</div></div>'}
function wallet(){return'<div class="page-head"><h2>Wallet</h2><span class="muted">Test cards. Any future date, any 3 digits, any ZIP.</span></div><div class="cards">'+CARDS.map(function(c,i){return'<button type="button" class="wcard" data-office="copy" data-copy="'+c[1].replace(/\s/g,'')+'" data-testid="wallet-card-'+i+'"><small>'+c[0]+'</small><span class="mono">'+c[1]+'</span><small>12/34 · 123 · '+esc(c[2])+'</small></button>'}).join('')+'</div><div class="panel"><h3>Bank account</h3><p class="mono">Routing 110000000 · Account 000123456789</p></div>'}
function calendar(p){var ev=mine(p,['event']);return'<div class="page-head"><h2>Calendar</h2></div><div class="panel">'+(ev.map(function(i){return'<div class="ev" data-testid="event-'+i.n+'"><div><b>'+esc(i.subject)+'</b><br><small>'+esc(core.fmtDate(i.when.slice(0,10)))+' '+esc(i.when.slice(11))+' · from '+esc(i.from)+'</small></div>'+(i.status==='pending'?'<span class="spacer"></span><button class="btn" data-office="decline" data-n="'+i.n+'" data-testid="btn-decline">Decline</button><button class="btn primary" data-office="accept" data-n="'+i.n+'" data-testid="btn-accept">Accept</button>':'<span class="spacer"></span><span class="pill t-'+(i.status==='accepted'?'ok':'bad')+'">'+(i.status==='accepted'?'Accepted':'Declined')+'</span>')+'</div>'}).join('')||'<p class="empty">Nothing scheduled.</p>')+'</div>'}
function files(p){var got=mine(p,['file']);return'<div class="page-head"><h2>Files</h2><span class="muted">Download these, then upload them anywhere.</span></div><div class="panel">'+FILES.concat(got.map(function(i){return[i.name,i.type||'text/plain',i.body||'']})).map(function(f,i){return'<div class="ev"><b>'+esc(f[0])+'</b><span class="spacer"></span><a class="btn" download="'+esc(f[0])+'" data-testid="file-'+i+'" href="data:'+f[1]+';charset=utf-8,'+encodeURIComponent(f[2])+'">Download</a></div>'}).join('')+'</div>'}

core.A.ext.screens.push(function(r){if(r.app!=='office')return false;
 var p=person(r.screen)||me(),t=r.id||(person(r.screen)?'mail':'mail'),n=Number(location.hash.split('?')[0].split('/')[4])||null;
 if(!person(r.screen)){location.replace('#/office/'+p.key+'/mail');return true}
 try{localStorage.setItem(ME,p.key)}catch(x){}
 shell(p,t,t==='phone'?phone(p,n):t==='wallet'?wallet():t==='calendar'?calendar(p):t==='files'?files(p):mail(p,n));
 if(t==='phone'&&!on('test')){clearInterval(tick.i);tick.i=setInterval(tick,1000)}return true});
function tick(){var c=document.getElementById('totp-code');if(!c){clearInterval(tick.i);return}var p=me(),v=totp(p);if(c.getAttribute('data-code')!==v){c.setAttribute('data-code',v);c.textContent=v.replace(/(\d{3})/,'$1 ')}var l=document.getElementById('totp-left');if(l)l.textContent=(30-Math.floor(Date.now()/1000)%30)+'s'}
function refresh(){var r=core.parse();if(r.app==='office')core.render();else{var b=document.getElementById('btn-office');if(b)b.outerHTML=officeBtn()}}
function officeBtn(){var n=unread(me());return'<a class="btn" id="btn-office" data-testid="btn-office" href="#/office">Office'+(n?' <span class="badge">'+n+'</span>':'')+'</a>'}
core.A.ext.bar.push(function(){return on('office')?officeBtn():''});
function reset(){var pre='arcade:'+core.TP+'office',ks=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf(pre)===0&&k!==pre+'-remote')ks.push(k)}ks.forEach(function(k){localStorage.removeItem(k)})}catch(x){}return ks.length}
core.A.ext.after.push(function(act){if(act==='reset-all')reset()});

root.addEventListener('click',function(ev){var el=ev.target.closest('[data-office]');if(!el)return;var a=el.getAttribute('data-office'),n=Number(el.getAttribute('data-n'));
 if(a==='clear'){var k=CLEAR[el.getAttribute('data-tool')],pk=el.getAttribute('data-person'),who=PEOPLE.filter(function(x){return x.key===pk})[0],d=load();if(!k||!who)return;d.items=d.items.filter(function(i){return!(i.to===who.email&&k.indexOf(i.kind)>-1)});save(d);core.toast('Cleared');core.render();return}
 if(a==='tab'){phone.tab=el.getAttribute('data-tab');core.render();return}
 if(a==='approve'||a==='deny'){setItem(n,{status:a==='approve'?'approved':'denied'});core.send('message',null,null,null,item(n));return}
 if(a==='accept'||a==='decline'){setItem(n,{status:a==='accept'?'accepted':'declined'});return}
 if(a==='copy'){var v=el.getAttribute('data-copy');try{navigator.clipboard.writeText(v)}catch(x){}core.toast('Card number copied')}});
root.addEventListener('change',function(ev){if(ev.target.id==='office-person'){location.hash='#/office/'+ev.target.value+'/'+(core.parse().id||'mail')}});
window.addEventListener('storage',function(ev){if(ev.key!==KEY||!ev.newValue)return;var o=ev.oldValue?JSON.parse(ev.oldValue):{seq:0},d=JSON.parse(ev.newValue);d.items.forEach(function(i){if(i.n>o.seq&&i.to===me().email)banner(i)});refresh()});

/* app events that send messages */
var M={
 shop:{orders:function(r){return{kind:'mail',subject:'Order '+r.no+' received',body:'Thanks for your order of '+core.money(r.total||0)+'. We\'ll email you when it ships.',sms:'Shop Stand: order '+r.no+' received.'}}},
 help:{tickets:function(r){return{kind:'mail',subject:'We got your request: '+r.subj,body:'Your ticket is open. A support agent will reply soon.'}}},
 pay:{transactions:function(r){return{kind:'push',body:'Payment of '+core.money(r.amount||0)+' from '+(r.cust||'a customer')}}},
 hr:{timeoff:function(r){return{kind:'event',subject:'Time off: '+(r.who||'request'),when:(r.from||core.iso(0))+' 09:00'}}},
 books:{invoices:function(r){return{kind:'mail',subject:'Invoice '+r.no+' sent',body:'Invoice '+r.no+' for '+core.money(r.amount||0)+' is attached.',file:{name:'invoice-'+String(r.no).toLowerCase()+'.csv',type:'text/csv',body:'Invoice,Customer,Amount\n'+r.no+','+(r.cust||'')+','+(r.amount||0)+'\n'}}}},
 vault:{signatures:function(r){return{kind:'mail',subject:'Please sign: '+r.doc,body:'You have a document waiting for your signature.',link:'#/vault/signatures/'+r.id,linkText:'Review and sign'}}},
 learn:{learners:function(r){return{kind:'mail',subject:'You\'re enrolled in '+(r.course||'a course'),body:'Welcome aboard. Your first lesson is ready.'}}},
 care:{appts:function(r){return{kind:'sms',body:'Care Records: appointment booked for '+(r.patient||'a patient')+'. Reply C to confirm.'}}}
};
core.A.ext.after.push(function(act,info){if(act!=='create'||!info.a||!M[info.a.id]||!M[info.a.id][info.e.key])return;
 var m=M[info.a.id][info.e.key](info.rec),to=me().email,from=info.a.name;
 if(m.kind==='mail')send({kind:'mail',to:to,from:from+' <no-reply@example.com>',subject:m.subject,body:m.body,link:m.link,linkText:m.linkText});
 if(m.kind==='sms'||m.sms)send({kind:'sms',to:to,from:from,body:m.sms||m.body});
 if(m.kind==='push')send({kind:'push',to:to,from:from,body:m.body,status:'pending'});
 if(m.kind==='event')send({kind:'event',to:to,from:from,subject:m.subject,when:m.when,status:'pending'});
 if(m.file)send({kind:'file',to:to,from:from,name:m.file.name,type:m.file.type,body:m.file.body})});

/* mail delivered to the server */
var RID='arcade:'+TP+'office-remote';
function pull(){if(!core.API)return;var since=0;try{since=Number(localStorage.getItem(RID))||0}catch(x){}
 fetch(core.API+'/mail?tenant='+core.T+'&since='+since).then(function(r){return r.ok?r.json():[]}).then(function(list){if(!list.length)return;var d=load(),top=since,fresh=[];
  list.forEach(function(m){top=Math.max(top,m.id);if(d.items.some(function(i){return i.rid===m.id}))return;if(!person(m.to))addPerson({name:m.to,email:m.to,role:'Customer'});
   var it=push(d,{kind:'mail',to:m.to,from:m.from,subject:m.subject,body:m.text||'',html:m.html||'',rid:m.id,read:false});fresh.push(it)});
  save(d);try{localStorage.setItem(RID,String(top))}catch(x){}fresh.forEach(function(i){if(i.to===me().email)banner(i)});if(fresh.length)refresh()}).catch(function(){})}
if(core.API){pull();setInterval(pull,2000)}
core.office={reset:reset,pull:pull,people:PEOPLE,person:person,addPerson:addPerson,me:me,send:send,sendCode:sendCode,approval:approval,item:item,setItem:setItem,totp:totp,totpOk:totpOk,secret:secret,otpauth:otpauth,load:load};
});
