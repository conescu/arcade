(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
'use strict';
var esc=core.esc,Q=core.Q,on=core.on,TP=core.TP,root=core.root,O=function(){return core.office};
var CH=(function(){try{return JSON.parse(localStorage.getItem('arcade-lock'))||{}}catch(x){return{}}})();
var MODE='0',ENFORCE=true,ACTIVE=false,SCOPE=null;
var LEVELS={'0':'None','1':'Password','2':'Password and emailed code','3':'Password and authenticator code','4':'Password and text-message code','5':'Password and picture puzzle','push':'Password and approval on your phone','sso':'Single sign-on only','passkey':'Passkey only','invite':'Invite only'};
var AK='arcade-lock-apps';
function apps(){try{return JSON.parse(localStorage.getItem(AK))||{}}catch(x){return{}}}
function scope(){var id=String(location.hash).replace(/^#\/?/,'').split(/[\/?]/)[0];if(core.byId[id])return id;if(/^(signin|signup|forgot|reset|join|idp)$/.test(id)){var h=sget(K.ret);id=h&&String(h).replace(/^#\/?/,'').split(/[\/?]/)[0];if(core.byId[id])return id}return null}
function norm(m){m=String(m).toLowerCase();if(m==='none'||m==='off')m='0';return LEVELS[m]?m:'1'}
function pick(){var app=scope(),saved=app&&apps()[app];
 if(Q.security!=null){MODE=norm(Q.security);ENFORCE=Q.enforce!=null?Q.enforce!=='0':true;if(app){var all=apps();all[app]={mode:MODE,enforce:ENFORCE};try{localStorage.setItem(AK,JSON.stringify(all))}catch(x){}}}
 else if(saved){MODE=norm(saved.mode);ENFORCE=Q.enforce!=null?Q.enforce!=='0':saved.enforce!==false}
 else{MODE=norm(CH.mode||'0');ENFORCE=Q.enforce!=null?Q.enforce!=='0':CH.enforce!==false}
 SCOPE=app;ACTIVE=MODE!=='0'}
var K={ret:'arcade:'+TP+'return',acc:'arcade:'+TP+'accounts',sess:'arcade:'+TP+'session',pend:'arcade:'+TP+'pending',tok:'arcade:'+TP+'tokens',lock:'arcade:'+TP+'locks',dev:'arcade:'+TP+'device',keys:'arcade:'+TP+'passkeys'};
var ROLES={Admin:[],Staff:['delete','reset','reset-all'],Contractor:['create','update','delete','reset','reset-all'],Customer:['create','update','delete','reset','reset-all']};
var LOCK_AT=parseInt(Q.lockout,10)||0,IDLE=idle(Q.timeout),msg='',stepped=null;

function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(x){return d}}
function put(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(x){}}
function sget(k){try{return JSON.parse(sessionStorage.getItem(k))}catch(x){return null}}
function sput(k,v){try{if(v==null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,JSON.stringify(v))}catch(x){}}
function idle(v){if(!v)return 0;var m=String(v).match(/^(\d+)(s?)$/);return m?Number(m[1])*(m[2]?1000:60000):0}
function token(){var s='',c='abcdefghijkmnpqrstuvwxyz23456789';for(var i=0;i<20;i++)s+=c[Math.floor(Math.random()*c.length)];return s}

var BUILTIN=O().people.map(function(p){return p.email});
function account(email){email=String(email||'').trim().toLowerCase();var a=get(K.acc,{})[email];if(a)return a;var p=BUILTIN.indexOf(email)>-1&&O().person(email);return p?{email:p.email,name:p.name,role:p.role==='Customer'?'Customer':p.role,password:'arcade',alt:'Sample1234',builtin:true}:null}
function saveAccount(a){var all=get(K.acc,{});all[a.email]=a;put(K.acc,all);O().addPerson({name:a.name,email:a.email,role:a.role,phone:a.phone||''})}
Object.keys(get(K.acc,{})).forEach(function(e){var a=get(K.acc,{})[e];O().addPerson({name:a.name,email:a.email,role:a.role})});
function current(){var e=null;try{e=localStorage.getItem(core.signKey())}catch(x){}return e?account(e):null}
function role(){if(ACTIVE){var a=current();return a?a.role:'Admin'}var r=String(Q.role||'').toLowerCase();for(var k in ROLES)if(k.toLowerCase()===r)return k;return'Admin'}
function setMe(email){var p=O().person(email);try{localStorage.setItem('arcade:'+TP+'office-me',p?p.key:'')}catch(x){}}

function signIn(a){try{localStorage.setItem(core.signKey(),a.email)}catch(x){}put(K.sess,{email:a.email,last:Date.now()});sput(K.pend,null);setMe(a.email);
 var locks=get(K.lock,{});delete locks[a.email];put(K.lock,locks);core.send('signin');
 if(on('newdevice')&&!get(K.dev,null)){put(K.dev,{at:Date.now()});O().send({kind:'mail',to:a.email,from:'SaaS Arcade security <security@example.com>',subject:'New sign-in to your account',body:'Your account was just used to sign in from a new device:\n\n'+deviceName()+'\n\nIf this was you, there\'s nothing to do. If not, reset your password.',link:'#/forgot',linkText:'Reset my password'});msg='We noticed a new device and emailed you about it.'}
 else put(K.dev,get(K.dev,{at:Date.now()}));
 var back=sget(K.ret);sput(K.ret,null);sput('arcade:'+TP+'last-email',null);go(location.hash.split('?')[0].match(/^#\/(signin|signup|forgot|reset|join|idp|verify)/)?back||'#/':null)}
function signOut(why){try{localStorage.removeItem(core.signKey())}catch(x){}put(K.sess,null);sput(K.pend,null);msg=why||'';core.send('signout');core.render()}
function go(h){if(h&&location.hash!==h)location.hash=h;else core.render()}
function deviceName(){var u=navigator.userAgent;return(/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'A browser')+' on '+(/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iOS':'Linux')}
function locked(email){if(!LOCK_AT)return false;var l=get(K.lock,{})[email];return l&&l.n>=LOCK_AT}
function miss(email){if(!LOCK_AT)return'';var all=get(K.lock,{}),l=all[email]||{n:0};l.n+=1;all[email]=l;put(K.lock,all);
 if(l.n>=LOCK_AT){var t=token();tok(t,{type:'unlock',email:email});O().send({kind:'mail',to:email,from:'SaaS Arcade security <security@example.com>',subject:'Your account is locked',body:'There were '+LOCK_AT+' wrong tries, so we locked your account.\n\nUse the link below to unlock it.',link:'#/reset/'+t,linkText:'Unlock and reset password'});return' Your account is now locked. We emailed you a link to unlock it.'}
 return' '+(LOCK_AT-l.n)+' '+(LOCK_AT-l.n===1?'try':'tries')+' left.'}
function tok(t,v){var all=get(K.tok,{});all[t]=v;put(K.tok,all)}
function untok(t){var all=get(K.tok,{}),v=all[t];return v||null}
function burn(t){var all=get(K.tok,{});delete all[t];put(K.tok,all)}

/* second steps */
function second(a){var m=MODE;
 if(m==='2'||m==='4'){var code=O().sendCode(a.email,m==='4'?'sms':'mail','SaaS Arcade','sign in');sput(K.pend,{email:a.email,step:'code',via:m==='4'?'sms':'mail',code:code});setMe(a.email);return core.render()}
 if(m==='3'){sput(K.pend,{email:a.email,step:'totp'});return core.render()}
 if(m==='push'){var it=O().approval(a.email,'SaaS Arcade','Is this you signing in from '+deviceName()+'?');setMe(a.email);sput(K.pend,{email:a.email,step:'push',n:it.n});return core.render()}
 signIn(a)}
function captcha(){var c=sget('arcade:'+TP+'captcha');if(!c){var s='',ch='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=on('test')?core.rng('captcha'+TP):Math.random;for(var i=0;i<5;i++)s+=ch[Math.floor(r()*ch.length)];c={text:s};sput('arcade:'+TP+'captcha',c)}return c.text}
function captchaSVG(t){var r=core.rng('cap'+t),out='<svg class="captcha-img" viewBox="0 0 200 64" width="200" height="64" role="img" aria-label="Puzzle picture"><rect width="200" height="64" fill="#eef2f7"/>';
 for(var i=0;i<6;i++)out+='<path d="M'+Math.round(r()*200)+' '+Math.round(r()*64)+' Q'+Math.round(r()*200)+' '+Math.round(r()*64)+' '+Math.round(r()*200)+' '+Math.round(r()*64)+'" stroke="#94a3b8" fill="none" stroke-width="2"/>';
 t.split('').forEach(function(c,i){out+='<text x="'+(22+i*34)+'" y="'+(42+Math.round(r()*10-5))+'" transform="rotate('+Math.round(r()*30-15)+' '+(30+i*34)+' 36)" font-size="30" font-family="monospace" font-weight="700" fill="#1e293b">'+c+'</text>'});return out+'</svg>'}

/* pages */
function brand(){var h=sget(K.ret)||location.hash;return core.byId[String(h).replace(/^#\/?/,'').split(/[\/?]/)[0]]||null}
function card(title,body,id){var a=brand(),n=a?a.name:'SaaS Arcade';document.title=title+' | '+n;root.innerHTML='<div class="lobby signin'+(a?' app-signin" style="--brand:'+a.color:'')+'"><a class="btn signin-back" id="btn-back" data-testid="btn-back" href="#/">← Arcade</a>'+lockBtn()+'<div class="signin-card" id="'+(id||'auth-card')+'"><h1 class="signin-brand">'+(a?core.logo(a,36):'')+esc(n)+'</h1>'+body+hint()+'</div></div>';var f=root.querySelector('input:not([type=hidden])');if(f)f.focus()}
function note(){var m=msg;msg='';return m?'<div class="signin-note" id="auth-note" role="status">'+esc(m)+'</div>':''}
function err(e){return e?'<div class="signin-err" id="signin-error" role="alert">'+esc(e)+'</div>':''}
function field(id,label,type,val,ac){return'<label for="'+id+'">'+label+'<input id="'+id+'" data-testid="'+id+'" name="'+id.replace(/^\w+-/,'')+'" type="'+type+'"'+(val?' value="'+esc(val)+'"':'')+(ac?' autocomplete="'+ac+'"':'')+'></label>'}
function links(){return'<p class="signin-links">'+(MODE==='invite'||MODE==='sso'?'':'<a href="#/signup" id="link-signup" data-testid="link-signup">Create an account</a>')+(MODE==='sso'||MODE==='passkey'?'':'<a href="#/forgot" id="link-forgot" data-testid="link-forgot">Forgot password?</a>')+'</p>'}
var E='';
function signinPage(){var p=sget(K.pend),e=E;E='';
 if(p&&p.step==='code')return card('Enter your code','<p>We sent a 6-digit code to your '+(p.via==='sms'?'phone':'email')+' ('+esc(p.email)+'). Open the Office to read it.</p>'+note()+err(e)+'<form id="code-form" data-testid="code-form">'+field('auth-code','Code','text','','one-time-code')+'<button class="btn primary" id="btn-verify" data-testid="btn-verify">Verify</button></form><p class="signin-links"><a href="#/office" data-testid="link-office">Open the Office</a><a href="#" data-sec="resend" id="link-resend" data-testid="link-resend">Send a new code</a><a href="#" data-sec="cancel" data-testid="link-cancel">Start over</a></p>');
 if(p&&p.step==='totp')return card('Authenticator code','<p>Enter the 6-digit code from your authenticator app. In the arcade it\'s in Office, Phone, Authenticator.</p>'+note()+err(e)+'<form id="totp-form" data-testid="totp-form">'+field('auth-totp','Code','text','','one-time-code')+'<button class="btn primary" id="btn-verify" data-testid="btn-verify">Verify</button></form><p class="signin-links"><a href="#/office" data-testid="link-office">Open the Office</a><a href="#" data-sec="cancel" data-testid="link-cancel">Start over</a></p>');
 if(p&&p.step==='push'){var it=O().item(p.n);if(it&&it.status==='approved'){signIn(account(p.email));return}
  if(it&&it.status==='denied'){sput(K.pend,null);E='The sign-in was denied on your phone.';return signinPage()}
  return card('Check your phone','<p>We sent a sign-in request to '+esc(p.email)+'\'s phone. Approve it in Office, Phone, Approvals.</p>'+note()+'<p class="signin-wait" id="push-wait">Waiting for approval…</p><button class="btn primary" id="btn-push-approve" data-testid="btn-push-approve" data-sec="approve">Approve it for me</button><p class="signin-links"><a href="#/office" data-testid="link-office">Open the Office</a><a href="#" data-sec="cancel" data-testid="link-cancel">Start over</a></p>')}
 if(MODE==='sso')return card('Sign in','<p>Your company signs in with Arcade ID.</p>'+note()+err(e)+'<a class="btn primary sso-btn" id="btn-sso" data-testid="btn-sso" href="#/idp">Continue with Arcade ID</a>');
 if(MODE==='passkey')return card('Sign in','<p>This app uses passkeys instead of passwords.</p>'+note()+err(e)+'<button class="btn primary" id="btn-passkey" data-testid="btn-passkey" data-sec="passkey">Sign in with a passkey</button>'+links());
 card('Sign in','<p>Sign in to continue.</p>'+note()+err(e)+'<form id="auth-form" data-testid="auth-form">'+field('auth-email','Email','email',sget('arcade:'+TP+'last-email')||'','username')+field('auth-password','Password','password','','current-password')+
  (MODE==='5'?'<div class="captcha" id="captcha" data-testid="captcha"><p>Type the characters in the picture.</p>'+captchaSVG(captcha())+field('auth-captcha','Characters','text','','off')+'<a href="#" data-sec="newpic" id="link-newpic" data-testid="link-newpic">New picture</a></div>':'')+
  '<button class="btn primary" id="btn-signin" data-testid="btn-signin" type="submit">Sign in</button></form>'+links()+'')}
function signupPage(){var p=sget('arcade:'+TP+'signup'),e=E;E='';
 if(MODE==='invite')return card('Invite only','<p>New accounts need an invite from an admin. Ask a teammate to invite you.</p><p class="signin-links"><a href="#/signin">Back to sign in</a></p>');
 if(p&&p.code)return card('Check your email','<p>We sent a code to '+esc(p.email)+'. Enter it to finish creating your account.</p>'+err(e)+'<form id="verify-form" data-testid="verify-form">'+field('signup-code','Code','text','','one-time-code')+'<button class="btn primary" id="btn-verify" data-testid="btn-verify">Create account</button></form><p class="signin-links"><a href="#/office" data-testid="link-office">Open the Office</a><a href="#" data-sec="signup-cancel">Start over</a></p>');
 card('Create an account','<p>Your account is the admin of a new workspace.</p>'+err(e)+'<form id="signup-form" data-testid="signup-form">'+field('signup-name','Name','text','','name')+field('signup-email','Work email','email','','email')+(MODE==='passkey'?'':field('signup-password','Password (8 or more characters)','password','','new-password'))+'<button class="btn primary" id="btn-signup" data-testid="btn-signup">Continue</button></form><p class="signin-links"><a href="#/signin">I already have an account</a></p>')}
function forgotPage(){var e=E;E='';card('Reset your password','<p>We\'ll email you a link to choose a new password.</p>'+note()+err(e)+'<form id="forgot-form" data-testid="forgot-form">'+field('forgot-email','Email','email','','username')+'<button class="btn primary" id="btn-forgot" data-testid="btn-forgot">Email me a link</button></form><p class="signin-links"><a href="#/signin">Back to sign in</a><a href="#/office" data-testid="link-office">Open the Office</a></p>')}
function resetPage(t){var v=untok(t),e=E;E='';if(!v||(v.type!=='reset'&&v.type!=='unlock'))return card('Link expired','<p>This link has already been used or has expired.</p><p class="signin-links"><a href="#/forgot">Send a new link</a></p>');
 card('Choose a new password','<p>For '+esc(v.email)+'.</p>'+err(e)+'<form id="reset-form" data-testid="reset-form" data-token="'+esc(t)+'">'+field('reset-password','New password (8 or more characters)','password','','new-password')+'<button class="btn primary" id="btn-reset-password" data-testid="btn-reset-password">Save password</button></form>')}
function joinPage(t){var v=untok(t),e=E;E='';if(!v||v.type!=='invite')return card('Invite expired','<p>This invite has already been used or has expired. Ask for a new one.</p>');
 card('Join the workspace','<p>'+esc(v.from)+' invited '+esc(v.email)+' as '+esc(v.role)+'.</p>'+err(e)+'<form id="join-form" data-testid="join-form" data-token="'+esc(t)+'">'+field('join-name','Your name','text','','name')+(MODE==='passkey'?'':field('join-password','Password (8 or more characters)','password','','new-password'))+'<button class="btn primary" id="btn-join" data-testid="btn-join">Join</button></form>')}
function idpPage(){var e=E;E='';document.title='Arcade ID';root.innerHTML='<div class="idp"><div class="idp-card" id="idp-card"><div class="idp-brand">◆ Arcade ID</div><h2>Sign in to continue to SaaS Arcade</h2>'+err(e)+'<form id="idp-form" data-testid="idp-form">'+field('idp-email','Work email','email','','username')+field('idp-password','Password','password','','current-password')+'<button class="btn primary" id="btn-idp" data-testid="btn-idp">Sign in</button></form>'+hint()+'</div></div>';var f=root.querySelector('input');if(f)f.focus()}
function invitePage(){var e=E;E='';var a=current();document.title='Invite | SaaS Arcade';
 root.innerHTML='<div class="app" id="app-invite"><header class="topbar"><a class="btn" id="btn-back" data-testid="btn-back" href="#/">← Arcade</a><span class="appname">Invite a teammate</span><span class="spacer"></span></header><main class="main" style="grid-column:1/-1"><div class="panel" style="max-width:420px">'+note()+err(e)+(a.role!=='Admin'?'<p>Only admins can invite people. You are '+esc(a.role)+'.</p>':'<form id="invite-form" data-testid="invite-form" class="stack">'+field('invite-email','Email','email','','off')+'<label for="invite-role">Role<select id="invite-role" data-testid="invite-role" name="role"><option>Staff</option><option>Contractor</option><option>Admin</option></select></label><button class="btn primary" id="btn-invite" data-testid="btn-invite">Send invite</button></form>')+'</div></main></div>'}
function stepPage(){var s=stepped,e=E;E='';card('Confirm it\'s you','<p>To '+esc(s.label)+', enter a new code. '+(s.via==='totp'?'Use your authenticator app.':'We sent one to your '+(s.via==='sms'?'phone':'email')+'.')+'</p>'+err(e)+'<form id="step-form" data-testid="step-form">'+field('step-code','Code','text','','one-time-code')+'<button class="btn primary" id="btn-step" data-testid="btn-step">Confirm</button></form><p class="signin-links"><a href="#/office" data-testid="link-office">Open the Office</a><a href="#" data-sec="step-cancel" data-testid="link-cancel">Cancel</a></p>')}

/* gate */
core.A.ext.gates.push(function(r){pick();if(!ACTIVE)return false;
 if(r.app==='office')return false;
 if(stepped&&!stepped.ok&&r.app===stepped.app)return stepPage(),true;
 var a=current();
 if(a&&IDLE){var s=get(K.sess,null);if(!s||Date.now()-s.last>IDLE){signOut('You were signed out after '+(IDLE>=60000?IDLE/60000+' minutes':IDLE/1000+' seconds')+' without activity.');return true}}
 if(r.app==='idp'){if(a&&MODE!=='sso')return false;idpPage();return true}
 if(r.app==='signup'){signupPage();return true}
 if(r.app==='forgot'){forgotPage();return true}
 if(r.app==='reset'){resetPage(r.screen);return true}
 if(r.app==='join'){joinPage(r.screen);return true}
 if(r.app==='signin'){if(a){go(sget(K.ret)||'#/');return true}signinPage();return true}
 if(!core.byId[r.app]&&r.app!=='invite'){sput(K.pend,null);sput(K.ret,null);sput('arcade:'+TP+'last-email',null);return false}
 if(!a){var h=location.hash.split('?')[0],w=sget(K.ret);if(w!==h){if(w)sput(K.pend,null);sput(K.ret,h)}signinPage();return true}
 if(r.app==='invite'){invitePage();return true}
 return false});
function touch(){if(!ACTIVE||!IDLE||!current())return;var s=get(K.sess,null);if(s){if(Date.now()-s.last>IDLE){signOut('You were signed out after '+(IDLE>=60000?IDLE/60000+' minutes':IDLE/1000+' seconds')+' without activity.');return}s.last=Date.now();put(K.sess,s)}}
['click','keydown'].forEach(function(t){document.addEventListener(t,touch,true)});
if(IDLE)setInterval(function(){if(!current())return;var s=get(K.sess,null);if(s&&Date.now()-s.last>IDLE)signOut('You were signed out after '+(IDLE>=60000?IDLE/60000+' minutes':IDLE/1000+' seconds')+' without activity.')},1000);
setInterval(function(){var p=sget(K.pend);if(p&&p.step==='push'&&!current()){var it=O().item(p.n);if(it&&it.status!=='pending')core.render()}},800);

core.A.ext.bar.push(function(){if(!ACTIVE&&!Q.role)return lockBtn();var a=current();return(ACTIVE&&a&&a.role==='Admin'?'<a class="btn" id="btn-invite-open" data-testid="btn-invite-open" href="#/invite">Invite</a>':'')+(ACTIVE&&!on('signin')?'<button class="btn" id="btn-signout" data-testid="btn-signout" data-sec="signout">Sign out</button>':'')+'<span class="role-tag" id="role-tag" data-testid="role-tag">'+esc(role())+'</span>'+lockBtn()});
core.A.ext.lobbyBar.push(function(){return(ACTIVE&&!on('signin')&&current()?'<button class="btn-coin" id="btn-signout" data-testid="btn-signout" data-sec="signout">Sign out</button>':'')+lockBtn()});

/* roles and step-up */
var LABEL={create:'add records',update:'change records',delete:'delete records',reset:'reset demo data','reset-all':'reset every app'};
core.A.ext.guards.push(function(act,c){var r=role();if(ROLES[r]&&ROLES[r].indexOf(act)>-1){core.toast('Your role ('+r+') can\'t '+LABEL[act]+'.');return true}
 if(on('stepup')&&ACTIVE&&(act==='delete'||act==='reset'||act==='reset-all')){var now=Date.now();if(stepped&&stepped.ok&&stepped.act===act&&now-stepped.ok<60000)return false;
  var a=current(),via=MODE==='3'?'totp':MODE==='4'?'sms':'mail';stepped={act:act,label:LABEL[act],via:via,app:c.a?c.a.id:undefined,back:location.hash};
  if(via!=='totp')stepped.code=O().sendCode(a.email,via,'SaaS Arcade',LABEL[act]);core.render();return true}
 return false});

/* actions */
root.addEventListener('click',function(ev){var el=ev.target.closest('[data-sec]');if(!el)return;ev.preventDefault();var a=el.getAttribute('data-sec');
 if(a==='signout')return signOut();
 if(a==='approve'){var pp=sget(K.pend),pi=pp&&O().item(pp.n);if(pi)O().setItem(pp.n,{status:'approved'});return core.render()}
 if(a==='cancel'){sput(K.pend,null);return core.render()}
 if(a==='resend'){var p=sget(K.pend);p.code=O().sendCode(p.email,p.via,'SaaS Arcade','sign in');sput(K.pend,p);msg='We sent a new code.';return core.render()}
 if(a==='newpic'){sput('arcade:'+TP+'captcha',null);if(on('test'))sput('arcade:'+TP+'captcha',{text:'K7XQ2'});return core.render()}
 if(a==='signup-cancel'){sput('arcade:'+TP+'signup',null);return core.render()}
 if(a==='step-cancel'){var b=stepped.back;stepped=null;location.hash=b;return core.render()}
 if(a==='passkey')return passkeySignIn()});
root.addEventListener('submit',function(ev){var f=ev.target,id=f.id,v=function(n){var el=f.querySelector('[name="'+n+'"]');return el?el.value.trim():''};
 if(['auth-form','code-form','totp-form','signup-form','verify-form','forgot-form','reset-form','join-form','idp-form','invite-form','step-form'].indexOf(id)<0)return;
 ev.preventDefault();ev.stopImmediatePropagation();
 if(id==='auth-form'||id==='idp-form'){var email=v('email').toLowerCase(),pw=f.querySelector('[name=password]').value,acc=account(email);sput('arcade:'+TP+'last-email',email);
  if(!ENFORCE){acc=acc||account(BUILTIN[0]);if(MODE==='5')sput('arcade:'+TP+'captcha',null);return id==='idp-form'?signIn(acc):second(acc)}
  if(!/^[^@\s]+@[^@\s]+$/.test(email)){E='Enter your email.';return core.render()}
  if(locked(email)){E='This account is locked after too many tries. Check your email for an unlock link.';return core.render()}
  if(MODE==='5'&&v('captcha').toUpperCase()!==captcha()){sput('arcade:'+TP+'captcha',null);E='The characters didn\'t match. Try the new picture.';return core.render()}
  if(!acc||(acc.password!==pw&&acc.alt!==pw)){E=(acc?'That password isn\'t right.':'We don\'t know that email. Create an account first.')+(acc?miss(email):'');return core.render()}
  if(MODE==='5')sput('arcade:'+TP+'captcha',null);
  return id==='idp-form'?signIn(acc):second(acc)}
 if(id==='code-form'){var p=sget(K.pend);if(ENFORCE&&v('code')!==p.code){E='That code isn\'t right.'+miss(p.email);if(locked(p.email))sput(K.pend,null);return core.render()}return signIn(account(p.email))}
 if(id==='totp-form'){var q=sget(K.pend),acc2=account(q.email);if(ENFORCE&&!O().totpOk(O().person(q.email)||{email:q.email},v('totp'))){E='That code isn\'t right.'+miss(q.email);if(locked(q.email))sput(K.pend,null);return core.render()}return signIn(acc2)}
 if(id==='signup-form'){var em=v('email').toLowerCase(),nm=v('name'),pw2=f.querySelector('[name=password]');pw2=pw2?pw2.value:'';
  if(!nm){E='Enter your name.';return core.render()}if(!/^[^@\s]+@[^@\s]+$/.test(em)){E='Enter a work email.';return core.render()}
  if(account(em)){E='That email already has an account. Sign in instead.';return core.render()}
  if(MODE!=='passkey'&&pw2.length<8){E='Use 8 or more characters for your password.';return core.render()}
  O().addPerson({name:nm,email:em,role:'Admin'});setMe(em);
  var code=O().sendCode(em,'mail','SaaS Arcade','finish creating your account');sput('arcade:'+TP+'signup',{email:em,name:nm,password:pw2,code:code});return core.render()}
 if(id==='verify-form'){var s=sget('arcade:'+TP+'signup');if(v('code')!==s.code){E='That code isn\'t right.';return core.render()}
  var na={email:s.email,name:s.name,password:s.password,role:'Admin'};sput('arcade:'+TP+'signup',null);
  if(MODE==='passkey')return passkeyCreate(na);saveAccount(na);return signIn(na)}
 if(id==='forgot-form'){var fe=v('email').toLowerCase();if(account(fe)){var t=token();tok(t,{type:'reset',email:fe});O().send({kind:'mail',to:fe,from:'SaaS Arcade <no-reply@example.com>',subject:'Reset your password',body:'Someone asked to reset the password for '+fe+'.\n\nIf it was you, use the link below. It works once.',link:'#/reset/'+t,linkText:'Choose a new password'});setMe(fe)}
  msg='If that email has an account, we sent a link to it. Check the Office.';return core.render()}
 if(id==='reset-form'){var tk=f.getAttribute('data-token'),tv=untok(tk),np=f.querySelector('[name=password]').value;if(np.length<8){E='Use 8 or more characters.';return core.render()}
  var ra=account(tv.email);ra.password=np;delete ra.builtin;saveAccount(ra);burn(tk);var l=get(K.lock,{});delete l[tv.email];put(K.lock,l);msg='Your password is saved. Sign in with it now.';sput(K.pend,null);return go('#/signin')}
 if(id==='join-form'){var jt=f.getAttribute('data-token'),jv=untok(jt),jp=f.querySelector('[name=password]');jp=jp?jp.value:'';if(!v('name')){E='Enter your name.';return core.render()}if(MODE!=='passkey'&&jp.length<8){E='Use 8 or more characters.';return core.render()}
  var ja={email:jv.email,name:v('name'),password:jp,role:jv.role};burn(jt);if(MODE==='passkey')return passkeyCreate(ja);saveAccount(ja);return signIn(ja)}
 if(id==='invite-form'){var ie=v('email').toLowerCase(),ir=f.querySelector('[name=role]').value,me=current();if(!/^[^@\s]+@[^@\s]+$/.test(ie)){E='Enter an email.';return core.render()}
  var it=token();tok(it,{type:'invite',email:ie,role:ir,from:me.name});O().addPerson({name:ie,email:ie,role:ir});
  O().send({kind:'mail',to:ie,from:me.name+' via SaaS Arcade <no-reply@example.com>',subject:me.name+' invited you to SaaS Arcade',body:me.name+' invited you to join their workspace as '+ir+'.',link:'#/join/'+it,linkText:'Accept the invite'});
  msg='Invite sent to '+ie+'. It\'s in their Office mail.';return core.render()}
 if(id==='step-form'){var ok=stepped.via==='totp'?O().totpOk(O().person(current().email),v('code')):v('code')===stepped.code;if(!ok){E='That code isn\'t right.';return core.render()}
  var act=stepped.act,back=stepped.back;stepped={act:act,ok:Date.now()};location.hash=back;core.render();core.toast('Confirmed. Do it again to finish.')}
},true);

/* passkeys */
function b64(buf){return btoa(String.fromCharCode.apply(null,new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function rand(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a}
function passkeyCreate(a){if(!window.PublicKeyCredential){E='This browser can\'t make passkeys.';return core.render()}
 navigator.credentials.create({publicKey:{rp:{name:'SaaS Arcade',id:location.hostname},user:{id:rand(16),name:a.email,displayName:a.name},challenge:rand(32),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{residentKey:'preferred',userVerification:'preferred'},timeout:60000}})
 .then(function(c){var k=get(K.keys,{});k[c.id]=a.email;put(K.keys,k);saveAccount(a);signIn(a)})
 .catch(function(){E='The passkey wasn\'t created. Try again.';core.render()})}
function passkeySignIn(){if(!ENFORCE)return signIn(account(BUILTIN[0]));if(!window.PublicKeyCredential){E='This browser can\'t use passkeys.';return core.render()}
 var k=get(K.keys,{});navigator.credentials.get({publicKey:{challenge:rand(32),rpId:location.hostname,allowCredentials:Object.keys(k).map(function(id){return{type:'public-key',id:Uint8Array.from(atob(id.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((id.length+3)%4)),function(c){return c.charCodeAt(0)})}}),userVerification:'preferred',timeout:60000}})
 .then(function(c){var e=k[c.id]||k[b64(c.rawId)];if(!e){E='That passkey isn\'t for this app.';return core.render()}signIn(account(e))})
 .catch(function(){E='No passkey was used. Create an account first if you don\'t have one.';core.render()})}

/* lock menu */
var LOCKSVG='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 0 1 6 0v3H9Zm3 4a2 2 0 0 1 1 3.7V19h-2v-1.3A2 2 0 0 1 12 14Z"/></svg>';
var OPENSVG='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8 10V7a4 4 0 0 1 7.8-1.2"/><path fill="currentColor" fill-rule="evenodd" d="M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Zm6 4a2 2 0 0 0-1 3.7V19h2v-1.3A2 2 0 0 0 12 14Z"/></svg>';
function lockBtn(){pick();if(Q.lock==='0')return'';var off=MODE==='0'&&!on('signin'),st=off?'None':(MODE==='0'?'Sign-in':OPT[MODE])+(ENFORCE?', enforced':', not enforced'),t='Arcade Security: '+st;
 return'<button class="btn-lock'+(off?' is-open':!ENFORCE?' is-loose':'')+'" id="btn-lock" data-testid="btn-lock" data-sec="lock" data-state="'+(off?'open':ENFORCE?'locked':'loose')+'" aria-haspopup="dialog" title="'+esc(t)+'" aria-label="'+esc(t)+'">'+(off?OPENSVG:LOCKSVG)+'</button>'}
var ORDER=['0','1','2','3','4','5','push','sso','passkey','invite'];
var OPT={'0':'None','1':'Password','2':'Password + emailed code','3':'Password + authenticator code','4':'Password + text-message code','5':'Password + picture puzzle','push':'Password + approval on your phone','sso':'Company sign-in (SSO)','passkey':'Passkey','invite':'Invite only'};
function creds(m){if(m==='0')return'Nothing to sign in to. Every app opens straight away.';
 var c='Email <b>alex@example.com</b>, password <b>arcade</b>.';
 if(m==='2')c+=' Then the emailed code, shown on the sign-in page and in Office, Mail.';
 if(m==='4')c+=' Then the text-message code, shown on the sign-in page and in Office, Phone.';
 if(m==='3')c+=' Then the authenticator code, shown on the sign-in page and in Office, Phone, Authenticator.';
 if(m==='5')c+=' Then type the characters in the picture; the answer is shown under it.';
 if(m==='push')c+=' Then approve on the phone, or press Approve it for me.';
 if(m==='sso')c='Continue with Arcade ID, then email <b>alex@example.com</b>, password <b>arcade</b>.';
 if(m==='passkey')c='Create an account first; this device keeps the passkey.';
 if(m==='invite')c+=' New people need an invite from a signed-in admin.';
 return c}
function hint(){var p=sget(K.pend),x='';
 if(p&&p.step==='code')x='Test code: <b id="hint-code">'+esc(p.code)+'</b>';
 else if(p&&p.step==='totp'){var pr=O().person(p.email);x='Test code: <b id="hint-code">'+esc(pr?O().totp(pr):'')+'</b> (it changes every 30 seconds)'}
 else if(p&&p.step==='push')x='Approve in Office, Phone, Approvals, or press Approve it for me.';
 else x=creds(MODE)+(MODE==='5'?' Answer: <b id="hint-code">'+esc(captcha())+'</b>':'');
 return'<p class="signin-hint" id="signin-hint" data-testid="signin-hint">'+x+(ENFORCE?'':' Security isn\'t enforced, so any entry gets you in.')+'</p>'}
var modal=null,opener=null;
function openLock(){if(modal)return;pick();opener=document.activeElement;modal=document.createElement('div');modal.className='lock-wrap';modal.innerHTML='<div class="lock-modal" role="dialog" aria-modal="true" aria-labelledby="lock-title" id="lock-modal" data-testid="lock-modal"><button class="lock-x" id="btn-lock-close" data-testid="btn-lock-close" aria-label="Close">✕</button><h2 id="lock-title">Arcade Security</h2><p>Choose an option to simulate a security protocol. The goal is to demonstrate the workflow, not stop people from using the arcade.</p><label class="lock-enf"><input type="checkbox" id="lock-enforce" data-testid="lock-enforce"'+(ENFORCE?' checked':'')+(MODE==='0'?' disabled':'')+'> Enforce security</label><p class="lock-small">Uncheck this box to let users skip the security.</p><div class="lock-opts" role="radiogroup" aria-label="Security option">'+ORDER.map(function(m){return'<label class="lock-opt"><input type="radio" name="lock-mode" value="'+m+'" data-testid="lock-mode-'+m+'"'+(m===MODE?' checked':'')+'> '+esc(OPT[m])+'</label>'}).join('')+'</div><p class="lock-creds" id="lock-creds" data-testid="lock-creds">'+creds(MODE)+'</p>'+(MODE==='0'?'':'<p class="lock-small">The home page stays open. Each app asks you to sign in.</p>')+'</div>';
 document.body.appendChild(modal);var c=modal.querySelector('input[name=lock-mode]:checked');(c||modal.querySelector('input')).focus();
 modal.addEventListener('click',function(ev){if(ev.target===modal||ev.target.closest('#btn-lock-close'))closeLock()});
 modal.addEventListener('change',function(ev){var t=ev.target,m=t.name==='lock-mode'?t.value:MODE,e=t.id==='lock-enforce'?t.checked:ENFORCE;apply(m,e)})}
function closeLock(){if(!modal)return;modal.remove();modal=null;if(opener&&opener.focus)opener.focus()}
document.addEventListener('keydown',function(ev){if(modal&&ev.key==='Escape')closeLock()});
function apply(m,e){try{if(SCOPE){var all=apps();all[SCOPE]={mode:m,enforce:e};localStorage.setItem(AK,JSON.stringify(all))}else localStorage.setItem('arcade-lock',JSON.stringify({mode:m,enforce:e}))}catch(x){}
 sput(K.pend,null);sput('arcade:'+TP+'captcha',null);var u=new URL(location.href);u.searchParams.delete('security');u.searchParams.delete('enforce');sessionStorage.setItem('arcade-lock-open','1');location.replace(u.toString());if(u.toString()===location.href)location.reload()}
document.addEventListener('click',function(ev){if(ev.target.closest('[data-sec="lock"]')){ev.preventDefault();openLock()}});
if(sessionStorage.getItem('arcade-lock-open')){sessionStorage.removeItem('arcade-lock-open');setTimeout(function(){openLock();core.toast(OPT[MODE]+(MODE!=='0'&&!ENFORCE?', not enforced':''))},0)}
pick();core.security={get mode(){return MODE},levels:LEVELS,current:current,role:role,get enforce(){return ENFORCE},open:openLock};
});
