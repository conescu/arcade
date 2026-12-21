(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
if(!core.on('shared'))return;
var API=core.API||location.origin+'/api',T=core.T||1,PRE='arcade:'+core.TP,LOCAL=/^(signed-in|session|device|office-me|office-remote)$/,
 me=Math.random().toString(36).slice(2,10),ver=0,ready=false,queue=[],applying=false,dirty=false,
 set=Storage.prototype.setItem,rem=Storage.prototype.removeItem;
function mine(k){if(typeof k!=='string'||k.indexOf(PRE)!==0)return null;var s=k.slice(PRE.length);if(!core.TP&&/^t\d+:/.test(s))return null;return LOCAL.test(s)?null:s}
function push(s,v){if(applying||!ready)return;queue.push({k:s,v:v});clearTimeout(push.t);push.t=setTimeout(flush,60)}
function flush(){if(!queue.length)return;var body=JSON.stringify({set:queue.splice(0),by:me});fetch(API+'/store?tenant='+T,{method:'POST',headers:{'content-type':'application/json'},body:body}).catch(function(){})}
Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage){var s=mine(k);if(s)push(s,String(v))}};
Storage.prototype.removeItem=function(k){rem.call(this,k);if(this===localStorage){var s=mine(k);if(s)push(s,null)}};
function busy(){var a=document.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.closest('#drawer,#co-form,#panel-form,.signin-card')}
function wipe(){var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(mine(k))ks.push(k)}ks.forEach(function(k){rem.call(localStorage,k)})}
function poll(){fetch(API+'/store?tenant='+T+'&since='+ver).then(function(r){return r.json()}).then(function(d){
 var first=!ready;if(first){wipe();ready=true}
 var got=d.changes.filter(function(c){return first||c.by!==me});ver=d.ver;
 if(got.length){applying=true;got.forEach(function(c){if(c.v==null)rem.call(localStorage,PRE+c.k);else set.call(localStorage,PRE+c.k,c.v)});applying=false;dirty=true}
 if(first)dirty=true;
 if(dirty&&!busy()){dirty=false;core.forget();core.render()}
 document.documentElement.setAttribute('data-arcade-shared',ready?'1':'0');
}).catch(function(){}).then(function(){setTimeout(poll,core.on('test')?500:1500)})}
poll()});
