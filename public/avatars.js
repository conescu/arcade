(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(function(core){
var NAMES=['alien','runner','wagon','dino','rocket','robot','saucer','joystick','heart','cat'],
 dir=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'')+'avatars/',
 pick=core.on('test')?NAMES[0]:NAMES[Math.floor(Math.random()*NAMES.length)];
core.A.ext.rendered.push(function(){var h=document.querySelector('.lobby h1');if(!h||h.querySelector('.lobby-glyph'))return;
 var t=h.firstChild;if(!t||t.nodeType!==3||t.nodeValue!=='SaaS Arcade')return;
 var i=document.createElement('img');i.className='lobby-glyph';i.src=dir+pick+'.svg';i.alt='';i.setAttribute('aria-hidden','true');i.setAttribute('data-avatar',pick);
 t.nodeValue='SaaS';h.insertBefore(document.createTextNode(' Arcade'),t.nextSibling);h.insertBefore(i,t.nextSibling)})});
