(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
'use strict';
var esc=core.esc,Q=core.Q,on=core.on,TP=core.TP,root=core.root,A=core.A;
function get(k){try{return localStorage.getItem('arcade:'+TP+k)}catch(x){return null}}
function put(k,v){try{localStorage.setItem('arcade:'+TP+k,v)}catch(x){}}
var r=on('test')?core.rng('flaky'+TP):Math.random;

/* fake sensitive data */
if(on('sensitive')){
 var add=function(app,ent,cols){A.apps.forEach(function(a){if(a.id!==app)return;a.ents.forEach(function(e){if(e.key===ent)e.cols=e.cols.concat(cols)})})};
 A.pools.ssn=[];A.pools.dx=['Type 2 diabetes, stable','Seasonal allergies','Hypertension, on medication','Sprained ankle, healing','Migraines, twice a month','Asthma, mild','High cholesterol','Lower back pain'];
 for(var i=0;i<40;i++)A.pools.ssn.push('9'+String(10+i*2).slice(-2)+'-'+String(70+i).slice(-2)+'-'+String(1000+i*137).slice(-4));
 A.pools.pan=['4242 4242 4242 4242','4000 0566 5566 5556','5555 5555 5555 4444','3782 822463 10005','6011 1111 1111 1117'];
 A.pools.home=['12 Maple Street, Springfield','88 Harbor Road, Bayview','405 Cedar Court, Lakeside','7 Lakeview Drive, Hillcrest','230 Oak Avenue, Riverton'];
 add('care','patients',[['ssn','SSN','text','ssn'],['dob','Date of birth','date',[-30000,-6000]],['dx','Diagnosis','text','dx'],['phone','Phone','text','phone']]);
 add('hr','employees',[['ssn','SSN','text','ssn'],['salary','Salary','money',[52000,210000]],['home','Home address','text','home']]);
 add('pay','transactions',[['card','Card number','text','pan'],['cvc','CVC','int',[100,999]]]);
 add('shop','customers',[['card','Card on file','text','pan'],['home','Ship to','text','home']]);
 A.pools.phone=[];for(var j=0;j<20;j++)A.pools.phone.push('(555) 01'+String(10+j)+'-'+String(2000+j*31));
}

/* cookie banner */
function cookies(){if(!on('cookies')||get('cookies')||document.getElementById('cookie-banner'))return;
 var d=document.createElement('div');d.id='cookie-banner';d.setAttribute('data-testid','cookie-banner');d.setAttribute('role','dialog');d.setAttribute('aria-label','Cookies');
 d.innerHTML='<p><b>We use cookies.</b> Some keep the site working. Others help us understand how you use it.</p><div><button class="btn" id="btn-cookies-settings" data-testid="btn-cookies-settings">Settings</button><button class="btn" id="btn-cookies-reject" data-testid="btn-cookies-reject">Reject all</button><button class="btn primary" id="btn-cookies-accept" data-testid="btn-cookies-accept">Accept all</button></div>';
 document.body.appendChild(d);
 d.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;
  if(b.id==='btn-cookies-settings'){d.querySelector('p').innerHTML='<label><input type="checkbox" checked disabled> Needed to work</label> <label><input type="checkbox" id="cookie-stats" data-testid="cookie-stats"> Statistics</label> <label><input type="checkbox" id="cookie-ads" data-testid="cookie-ads"> Ads</label>';b.textContent='Save choices';b.id='btn-cookies-save';b.setAttribute('data-testid','btn-cookies-save');return}
  put('cookies',b.id.replace('btn-cookies-',''));d.parentNode.removeChild(d)})}

/* product tour */
var STEPS=function(a){return[['Welcome to '+a.name,'Take a quick look around. This takes three steps.'],['Your workspace','The menu on the left holds '+a.ents.map(function(e){return e.label.toLowerCase()}).join(', ')+'.'],['Start fresh any time','"Reset demo data" puts everything back the way it was.']]};
function tour(p){var old=document.getElementById('tour');if(old)old.parentNode.removeChild(old);if(!on('tour'))return;var a=core.byId[p.app];if(!a||!document.getElementById('app-'+a.id)||get('tour:'+a.id))return;
 var n=tour.n&&tour.a===a.id?tour.n:0;tour.a=a.id;tour.n=n;var s=STEPS(a)[n];
 var d=document.createElement('div');d.id='tour';d.className='tour-scrim';d.innerHTML='<div class="tour-box" role="dialog" aria-modal="true" aria-labelledby="tour-title" data-testid="tour"><small>'+(n+1)+' of 3</small><h3 id="tour-title">'+esc(s[0])+'</h3><p>'+esc(s[1])+'</p><div><button class="btn" id="btn-tour-skip" data-testid="btn-tour-skip">Skip tour</button><button class="btn primary" id="btn-tour-next" data-testid="btn-tour-next">'+(n<2?'Next':'Done')+'</button></div></div>';
 document.body.appendChild(d);
 d.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;if(b.id==='btn-tour-next'&&tour.n<2){tour.n+=1;tour(p);return}put('tour:'+a.id,'1');tour.n=0;d.parentNode.removeChild(d)})}

/* slow screens */
var SLOW=Math.min(10000,parseInt(Q.slow,10)||0);
function slow(p){if(!SLOW||!core.byId[p.app]||!document.getElementById('app-'+p.app))return;var m=document.getElementById('main');if(!m)return;var keep=m.innerHTML;
 m.setAttribute('aria-busy','true');m.innerHTML='<div class="skeleton" id="loading" data-testid="loading"><div></div><div></div><div></div><div></div></div>';
 var h=location.hash;setTimeout(function(){if(location.hash!==h||!document.getElementById('loading'))return;m.innerHTML=keep;m.removeAttribute('aria-busy');var f=root.querySelector('#drawer input,#drawer select');if(f)f.focus()},SLOW)}

/* errors that need a retry */
var FLAKY=Math.max(0,Math.min(1,parseFloat(Q.flaky)||0));
A.ext.guards.push(function(act){if(!FLAKY||(act!=='create'&&act!=='update'))return false;if(r()<FLAKY){core.toast('Something went wrong. Try again.');var b=document.getElementById('btn-save');if(b){b.classList.add('failed');setTimeout(function(){b.classList.remove('failed')},1200)}core.send('message',null,null,null,{kind:'error',body:'save failed'});return true}return false});

/* shadow DOM */
if(window.customElements&&!customElements.get('arcade-action'))customElements.define('arcade-action',class extends HTMLElement{connectedCallback(){if(this.shadowRoot)return;var s=this.attachShadow({mode:'open'});s.innerHTML='<style>a{display:inline-block;background:var(--accent,#3b6fd8);color:#fff;border-radius:8px;padding:7px 12px;font:500 14px var(--font,sans-serif);text-decoration:none}a:hover{filter:brightness(1.08)}</style><a part="button" href="'+this.getAttribute('href')+'" id="'+this.getAttribute('inner-id')+'" data-testid="'+this.getAttribute('inner-id')+'">'+esc(this.getAttribute('label'))+'</a>'}});
function shadow(){if(!on('shadow'))return;root.querySelectorAll('.page-head a.btn.primary[id^="btn-new-"]').forEach(function(a){var el=document.createElement('arcade-action');el.setAttribute('href',a.getAttribute('href'));el.setAttribute('inner-id',a.id);el.setAttribute('label',a.textContent);el.setAttribute('data-testid','shadow-'+a.id);a.parentNode.replaceChild(el,a)})}

/* support chat in a frame */
function frame(){if(!on('frame')||document.getElementById('help-frame'))return;var f=document.createElement('iframe');f.id='help-frame';f.title='Support chat';f.setAttribute('data-testid','help-frame');
 f.srcdoc='<!DOCTYPE html><html><head><style>body{font:14px system-ui,sans-serif;margin:0;padding:12px;background:#fff;color:#111827}h4{margin:0 0 8px}form{display:flex;flex-direction:column;gap:8px}input,textarea{font:inherit;padding:8px;border:1px solid #d0d5dd;border-radius:6px}button{background:#7c3aed;color:#fff;border:0;border-radius:6px;padding:8px;font:inherit}.ok{color:#166534}</style></head><body><h4>Need help?</h4><form id="chat-form" data-testid="chat-form"><input id="chat-email" data-testid="chat-email" type="email" placeholder="Your email" required><textarea id="chat-msg" data-testid="chat-msg" rows="3" placeholder="How can we help?" required></textarea><button id="chat-send" data-testid="chat-send">Send</button></form><script>document.getElementById("chat-form").onsubmit=function(e){e.preventDefault();parent.postMessage({arcadeChat:{email:document.getElementById("chat-email").value,msg:document.getElementById("chat-msg").value}},"*");document.body.innerHTML="<h4>Thanks!</h4><p class=ok id=chat-done>We got your message and emailed you a copy.</p>"}<\/script></body></html>';
 document.body.appendChild(f)}
window.addEventListener('message',function(ev){var m=ev.data&&ev.data.arcadeChat;if(!m||!core.office)return;core.office.send({kind:'mail',to:core.office.me().email,from:'Help Desk <support@example.com>',subject:'We got your message',body:'You wrote: "'+m.msg+'"\n\nFrom: '+m.email+'\n\nAn agent will reply soon.'})});

/* extra form fields: upload, rich text, date picker */
function fields(){if(!on('upload')&&!on('rich')&&!on('dates'))return;var form=document.getElementById('record-form');if(!form||form.getAttribute('data-extra'))return;form.setAttribute('data-extra','1');var foot=form;
 if(on('upload')){var l=document.createElement('label');l.setAttribute('for','f-attachment');l.innerHTML='Attachment<input id="f-attachment" data-testid="f-attachment" name="attachment" type="file"><small class="muted" id="f-attachment-name"></small>';foot.appendChild(l);
  l.querySelector('input').addEventListener('change',function(e){var f=e.target.files[0];document.getElementById('f-attachment-name').textContent=f?f.name+' ('+Math.ceil(f.size/1024)+' KB)':''})}
 if(on('rich')){var w=document.createElement('div');w.className='rich';w.innerHTML='<span class="rich-l">Notes</span><div class="rich-bar" role="toolbar" aria-label="Formatting"><button type="button" data-cmd="bold" data-testid="rich-bold" aria-label="Bold"><b>B</b></button><button type="button" data-cmd="italic" data-testid="rich-italic" aria-label="Italic"><i>I</i></button><button type="button" data-cmd="insertUnorderedList" data-testid="rich-list" aria-label="List">•</button></div><div class="rich-area" id="f-notes" data-testid="f-notes" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Notes"></div>';foot.appendChild(w);
  w.querySelector('.rich-bar').addEventListener('click',function(e){var b=e.target.closest('button');if(b){document.execCommand(b.getAttribute('data-cmd'));w.querySelector('.rich-area').focus()}})}
 if(on('dates'))form.querySelectorAll('input[type=date]').forEach(function(inp){inp.type='text';inp.readOnly=true;inp.classList.add('dp-input');inp.setAttribute('data-picker','1');inp.setAttribute('aria-haspopup','dialog')})}
root.addEventListener('click',function(ev){var inp=ev.target.closest('input[data-picker]');var old=document.getElementById('datepicker');if(old&&!ev.target.closest('#datepicker')){old.parentNode.removeChild(old)}if(!inp)return;picker(inp,inp.value||core.iso(0))});
function picker(inp,val){var d=new Date(val+'T00:00:00Z'),y=d.getUTCFullYear(),m=d.getUTCMonth(),first=new Date(Date.UTC(y,m,1)).getUTCDay(),days=new Date(Date.UTC(y,m+1,0)).getUTCDate(),MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
 var old=document.getElementById('datepicker');if(old)old.parentNode.removeChild(old);
 var box=document.createElement('div');box.id='datepicker';box.setAttribute('role','dialog');box.setAttribute('data-testid','datepicker');
 var h='<div class="dp-head"><button type="button" data-dp="-1" data-testid="dp-prev" aria-label="Previous month">‹</button><b>'+MON[m]+' '+y+'</b><button type="button" data-dp="1" data-testid="dp-next" aria-label="Next month">›</button></div><div class="dp-grid">'+['S','M','T','W','T','F','S'].map(function(x){return'<span>'+x+'</span>'}).join('');
 for(var i=0;i<first;i++)h+='<span></span>';for(var k=1;k<=days;k++){var iso=y+'-'+('0'+(m+1)).slice(-2)+'-'+('0'+k).slice(-2);h+='<button type="button" data-day="'+iso+'" data-testid="dp-'+iso+'" class="'+(iso===inp.value?'on':'')+'">'+k+'</button>'}
 box.innerHTML=h+'</div>';inp.parentNode.appendChild(box);
 box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.hasAttribute('data-dp')){picker(inp,new Date(Date.UTC(y,m+Number(b.getAttribute('data-dp')),1)).toISOString().slice(0,10));return}inp.value=b.getAttribute('data-day');inp.dispatchEvent(new Event('change',{bubbles:true}));box.parentNode.removeChild(box)})}

A.ext.rendered.push(function(p){cookies();tour(p);slow(p);shadow();frame();fields()});
core.annoy={};
});
