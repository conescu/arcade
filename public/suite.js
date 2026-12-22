(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
var I={
 mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6" fill="none" style="stroke:var(--c)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><rect x="10" y="17.5" width="4" height="1.6" rx=".8" style="fill:var(--c)"/>',
 wallet:'<rect x="2" y="6" width="20" height="14" rx="3"/><path d="M5 6l11-3 1.5 3z"/><circle cx="17" cy="13" r="1.6" style="fill:var(--c)"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><rect x="7" y="2.5" width="2.4" height="5" rx="1.2"/><rect x="14.6" y="2.5" width="2.4" height="5" rx="1.2"/><rect x="5" y="10" width="14" height="1.6" style="fill:var(--c)"/>',
 files:'<path d="M3 7a2 2 0 0 1 2-2h4.5l2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 checkout:'<path d="M3 4h3l2.2 10.5h10.3L21 7.5H7.2"/><circle cx="9.5" cy="19" r="1.8"/><circle cx="17" cy="19" r="1.8"/>',
 settings:'<rect x="3" y="5" width="18" height="2.6" rx="1.3"/><rect x="3" y="11" width="18" height="2.6" rx="1.3"/><rect x="3" y="17" width="18" height="2.6" rx="1.3"/><circle cx="8" cy="6.3" r="2.6"/><circle cx="15" cy="12.3" r="2.6"/><circle cx="10" cy="18.3" r="2.6"/>'};
var T=[
 ['mail','Mail','Inbox for every email the apps send: receipts, invites, codes.','#2563eb',{office:1},'#/office/alex/mail'],
 ['phone','Phone','Texts, a working authenticator app, and sign-in approvals.','#0d9488',{office:1},'#/office/alex/phone'],
 ['wallet','Wallet','Test cards that succeed, decline, or ask the bank to check.','#b7791f',{office:1},'#/office/alex/wallet'],
 ['calendar','Calendar','Invites from time off requests and meetings.','#e0762b',{office:1},'#/office/alex/calendar'],
 ['files','Files','Invoices and documents the apps hand you.','#7c3aed',{office:1},'#/office/alex/files'],
 ['checkout','Checkout','Buy from Shop Stand with test cards. No real money.','#d6457a',{office:1,checkout:1},'#/checkout/shop/1'],
 ['settings','Settings','Turn features on, build a test address, reset everything.','#475569',{panel:1},'#/panel']];
function href(flags,route){var q=new URLSearchParams(location.search);for(var k in flags)q.set(k,flags[k]);return'?'+q.toString()+route}
document.addEventListener('click',function(ev){if(!ev.target.closest('#btn-reset-office'))return;if(core.guard('reset-all',{}))return;core.office&&core.office.reset();core.send('message',null,null,null,{kind:'office',body:'reset'});core.render();core.toast('Office apps reset')});
core.A.ext.rendered.push(function(){var g=document.getElementById('lobby-grid');if(!g||document.getElementById('office-grid'))return;
 var s=document.createElement('section');s.className='lobby-office';s.id='lobby-office';
 s.innerHTML='<div class="lobby-office-head"><h2 class="lobby-h2"><a id="link-office" data-testid="link-office" href="'+core.esc(href({office:1},'#/office/alex/mail'))+'">The Office</a></h2><span class="spacer"></span><button class="btn-coin" type="button" id="btn-reset-office" data-testid="btn-reset-office">Reset Office apps</button><a class="btn-gear" id="btn-panel" data-testid="btn-panel" href="'+core.esc(href({},'#/panel'))+'" title="Settings" aria-label="Settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L2 13.7v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fill-rule="evenodd"/></svg></a></div><div class="grid office-grid" id="office-grid">'+T.map(function(t){
  return'<a class="cab cab-tool" id="card-office-'+t[0]+'" data-testid="card-office-'+t[0]+'" href="'+core.esc(href(t[4],t[5]))+'" style="--c:'+t[3]+'"><div class="cab-top"></div><div class="cab-body"><span class="logo" style="--c:'+t[3]+';--s:44px"><svg viewBox="0 0 24 24" aria-hidden="true">'+I[t[0]]+'</svg></span><div><div class="cab-cat">Office</div><div class="cab-name">'+t[1]+'</div></div><div class="cab-blurb">'+t[2]+'</div><div class="cab-foot"><span></span><span class="cab-play">OPEN</span></div></div></a>'}).join('')+'</div>';
 g.parentNode.insertBefore(s,g.nextSibling)})});
