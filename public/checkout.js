(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
'use strict';
var esc=core.esc,Q=core.Q,on=core.on,root=core.root,money=core.money;
var ON=on('checkout');
var CARDS={'4242424242424242':'ok','5555555555554444':'ok','378282246310005':'ok','4000000000000002':'declined','4000000000009995':'funds','4000002500003155':'3ds'};
var state={};

function ent(a,k){for(var i=0;i<a.ents.length;i++)if(a.ents[i].key===k)return a.ents[i]}
function luhn(n){var s=0,alt=false;for(var i=n.length-1;i>=0;i--){var d=+n[i];if(alt){d*=2;if(d>9)d-=9}s+=d;alt=!alt}return n.length>=12&&s%10===0}
function item(r){var a=core.byId[r.screen];if(r.screen==='shop'){var p=core.rows(a,ent(a,'products')).filter(function(x){return String(x.id)===String(r.id)})[0];return p?{app:a,name:p.name,price:Number(p.price)||0,back:'#/shop/products/'+p.id}:null}
 if(r.screen==='pay'){var amt=Number(Q.amount||state.amount||49);return{app:a,name:'Payment',price:amt,back:'#/pay/transactions',custom:true}}return null}

function page(r,err){var it=item(r);if(!it){location.replace('#/');return}
 var qty=state.qty||1,total=Math.round(it.price*qty*100)/100,me=core.office?core.office.me():{name:'',email:''},f=state.form||{};
 document.title='Checkout | SaaS Arcade';
 root.innerHTML='<div class="checkout" id="checkout" style="--accent:'+it.app.color+'"><div class="co-in"><a class="btn" id="btn-co-back" data-testid="btn-co-back" href="'+it.back+'">← Back to '+esc(it.app.name)+'</a>'+
 '<div class="co-grid"><section class="co-sum panel" id="co-summary"><h2>'+esc(it.app.name)+'</h2><div class="co-line"><span id="co-item">'+esc(it.name)+'</span><b>'+money(it.price)+'</b></div>'+
 (it.custom?'<label for="co-amount">Amount<input id="co-amount" data-testid="co-amount" type="number" min="1" step="1" value="'+it.price+'"></label>':'<label for="co-qty">Quantity<select id="co-qty" data-testid="co-qty">'+[1,2,3,4,5].map(function(n){return'<option'+(n===qty?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label>')+
 '<div class="co-line co-total"><span>Total</span><b id="co-total" data-testid="co-total">'+money(total)+'</b></div><p class="muted small">Test mode. No real money moves.</p></section>'+
 '<form class="panel co-pay" id="co-form" data-testid="co-form" novalidate><h2>Pay with card</h2>'+(err?'<div class="co-err" id="co-error" role="alert" data-testid="co-error">'+esc(err)+'</div>':'')+
 f2('co-email','Email','email',f.email||me.email,'email')+f2('co-name','Name on card','text',f.name||me.name,'cc-name')+f2('co-card','Card number','text',f.card||'','cc-number','1234 1234 1234 1234')+
 '<div class="co-row">'+f2('co-exp','Expiry (MM/YY)','text',f.exp||'','cc-exp','MM/YY')+f2('co-cvc','CVC','text',f.cvc||'','cc-csc','123')+f2('co-zip','ZIP','text',f.zip||'','postal-code','94110')+'</div>'+
 '<details class="co-wallet" id="co-wallet"><summary data-testid="co-wallet">Fill from Wallet</summary><div>'+[['4242 4242 4242 4242','Succeeds'],['4000 0000 0000 0002','Declined'],['4000 0000 0000 9995','Not enough money'],['4000 0025 0000 3155','Bank check']].map(function(c,i){return'<button type="button" class="btn" data-co="fill" data-card="'+c[0]+'" data-testid="co-fill-'+i+'">'+c[0].slice(-4)+' · '+c[1]+'</button>'}).join('')+'</div></details>'+
 '<button class="btn primary co-btn" id="btn-pay" data-testid="btn-pay" type="submit">Pay '+money(total)+'</button></form></div></div></div>'}
function f2(id,label,type,val,ac,ph){return'<label for="'+id+'">'+label+'<input id="'+id+'" data-testid="'+id+'" name="'+id.slice(3)+'" type="'+type+'" value="'+esc(val||'')+'" autocomplete="'+ac+'"'+(ph?' placeholder="'+ph+'"':'')+'></label>'}
function done(r,rec,it){document.title='Paid | SaaS Arcade';
 root.innerHTML='<div class="checkout" id="checkout" style="--accent:'+it.app.color+'"><div class="co-in"><section class="panel co-done" id="co-done" data-testid="co-done"><div class="co-check">✓</div><h2>Payment received</h2><p>'+esc(it.name)+' · <b id="co-paid">'+money(rec.total||rec.amount)+'</b></p><p class="muted">'+(r.screen==='shop'?'Order <b id="co-ref">'+esc(rec.no)+'</b>':'Transaction <b id="co-ref">'+esc(rec.id)+'</b>')+'. A receipt is in your Office mail.</p><p><a class="btn primary" id="btn-co-view" data-testid="btn-co-view" href="'+(r.screen==='shop'?'#/shop/orders':'#/pay/transactions')+'">View '+(r.screen==='shop'?'orders':'transactions')+'</a> <a class="btn" href="'+it.back+'">Back</a></p></section></div></div>'}
function bank(){var d=document.createElement('div');d.id='co-3ds';d.className='tour-scrim';d.innerHTML='<div class="tour-box co-3ds" role="dialog" aria-modal="true" aria-labelledby="co-3ds-title" data-testid="co-3ds"><small>Your bank</small><h3 id="co-3ds-title">Confirm this payment</h3><p>Your bank wants to check it\'s really you. This is a test bank: choose what happens.</p><div><button class="btn" data-co="3ds-fail" id="btn-3ds-fail" data-testid="btn-3ds-fail">Fail</button><button class="btn primary" data-co="3ds-ok" id="btn-3ds-ok" data-testid="btn-3ds-ok">Complete</button></div></div>';document.body.appendChild(d)}

function charge(r){var it=item(r),qty=state.qty||1,total=Math.round(it.price*qty*100)/100,a=it.app,me=core.office?core.office.me():{name:'Demo user',email:''},rec,list,e;
 if(r.screen==='shop'){e=ent(a,'orders');list=core.rows(a,e);var no='#'+(10999+list.length+1);rec={id:list.reduce(function(m,x){return Math.max(m,Number(x.id)||0)},0)+1,no:no,cust:state.form.name||me.name,total:total,status:'Paid',placed:core.iso(0)}}
 else{e=ent(a,'transactions');list=core.rows(a,e);rec={id:'TX-'+(10000+list.length+Math.floor(core.hash(String(Date.now()))%89999)),cust:state.form.name||me.name,amount:total,method:'Card',status:'Succeeded',date:core.iso(0)}}
 if(core.guard('create',{a:a,e:e,p:r}))return;
 list.unshift(rec);core.persist(a,e);core.send('create',a,e,rec.id,rec);
 if(core.office){var who=state.form.email||me.email;if(!core.office.person(who))core.office.addPerson({name:state.form.name||who,email:who,role:'Customer'});
  core.office.send({kind:'mail',to:who,from:a.name+' <receipts@example.com>',subject:'Your receipt from '+a.name,body:'Thanks for your payment.\n\n'+it.name+(qty>1?' × '+qty:'')+'\nTotal: '+money(total)+'\nCard ending '+state.form.card.slice(-4)+'\n'+(rec.no?'Order '+rec.no:'Transaction '+rec.id)})}
 state={};done(r,rec,it)}

function submit(r,f){var v=function(n){return(f.elements[n]?f.elements[n].value:'').trim()};state.form={email:v('email'),name:v('name'),card:v('card').replace(/\D/g,''),exp:v('exp'),cvc:v('cvc'),zip:v('zip')};
 var c=state.form,m=c.exp.match(/^(\d{1,2})\s*\/\s*(\d{2})$/),err='';
 if(!/^[^@\s]+@[^@\s]+$/.test(c.email))err='Enter your email.';
 else if(!c.name)err='Enter the name on the card.';
 else if(!luhn(c.card))err='Your card number is incorrect.';
 else if(!m||+m[1]<1||+m[1]>12)err='Enter the expiry as MM/YY.';
 else if(Date.UTC(2000+ +m[2],+m[1],1)<=(on('test')?core.BASE:Date.now()))err='Your card\'s expiration date is in the past.';
 else if(!/^\d{3,4}$/.test(c.cvc))err='Your card\'s security code is incomplete.';
 else if(!/^\d{5}$/.test(c.zip))err='Enter a 5-digit ZIP.';
 if(err){core.send('message',null,null,null,{kind:'payment',result:'invalid',body:err});return page(r,err)}
 var out=CARDS[c.card]||'ok';core.send('message',null,null,null,{kind:'payment',result:out,last4:c.card.slice(-4)});
 if(out==='declined')return page(r,'Your card was declined.');
 if(out==='funds')return page(r,'Your card has insufficient funds.');
 if(out==='3ds'){state.pending=r;return bank()}
 charge(r)}

core.A.ext.screens.push(function(r){if(r.app!=='checkout')return false;var c=core.byId[r.screen];if(!c){location.replace('#/');return true}
 if(state.key!==location.hash){state={key:location.hash}}page(r);return true});
core.A.ext.rendered.push(function(r){if(!ON)return;var a=core.byId[r.app];if(!a)return;
 if(a.id==='shop'&&r.screen==='products'&&r.id&&r.id!=='new'){var ft=root.querySelector('#drawer footer .spacer');if(ft&&!document.getElementById('btn-buy')){var b=document.createElement('a');b.className='btn';b.id='btn-buy';b.setAttribute('data-testid','btn-buy');b.href='#/checkout/shop/'+r.id;b.textContent='Buy now';ft.parentNode.insertBefore(b,ft)}}
 if(a.id==='pay'&&r.screen==='transactions'&&!r.id){var h=root.querySelector('.page-head');if(h&&!document.getElementById('btn-take')){var t=document.createElement('a');t.className='btn';t.id='btn-take';t.setAttribute('data-testid','btn-take');t.href='#/checkout/pay/new';t.textContent='Take a payment';h.appendChild(t)}}});

root.addEventListener('submit',function(ev){if(ev.target.id!=='co-form')return;ev.preventDefault();ev.stopImmediatePropagation();submit(core.parse(),ev.target)},true);
root.addEventListener('change',function(ev){var id=ev.target.id;if(id!=='co-qty'&&id!=='co-amount')return;if(id==='co-qty')state.qty=Number(ev.target.value);else state.amount=Math.max(1,Number(ev.target.value)||1);var it=item(core.parse());if(!it)return;var t=money(Math.round(it.price*(state.qty||1)*100)/100),T=document.getElementById('co-total'),b=document.getElementById('btn-pay'),l=document.querySelector('#co-summary .co-line b');if(T)T.textContent=t;if(b)b.textContent='Pay '+t;if(l)l.textContent=money(it.price)});
function keep(){var f=document.getElementById('co-form');if(!f)return;var v=function(n){return f.elements[n]?f.elements[n].value:''};state.form={email:v('email'),name:v('name'),card:v('card'),exp:v('exp'),cvc:v('cvc'),zip:v('zip')}}
root.addEventListener('click',function(ev){var b=ev.target.closest('[data-co]');if(!b)return;var a=b.getAttribute('data-co');
 if(a==='fill'){var f=document.getElementById('co-form');f.elements.card.value=b.getAttribute('data-card');if(!f.elements.exp.value)f.elements.exp.value='12/34';if(!f.elements.cvc.value)f.elements.cvc.value='123';if(!f.elements.zip.value)f.elements.zip.value='94110';document.getElementById('co-wallet').open=false}});
document.addEventListener('click',function(ev){var b=ev.target.closest('#co-3ds [data-co]');if(!b)return;var d=document.getElementById('co-3ds'),r=state.pending;d.parentNode.removeChild(d);state.pending=null;
 if(b.getAttribute('data-co')==='3ds-ok')charge(r);else{core.send('message',null,null,null,{kind:'payment',result:'3ds-failed'});page(r,'Your bank couldn\'t confirm the payment. Try another card.')}});
});
