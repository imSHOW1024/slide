'use strict';
const $=s=>document.querySelector(s),slides=[...document.querySelectorAll('section')],tabs=[...document.querySelectorAll('.tabs button')];
let page=0;
function show(i){
 page=Math.min(slides.length-1,Math.max(0,i));
 slides.forEach((s,n)=>s.hidden=n!==page);
 tabs.forEach(t=>t.classList.toggle('selected',t.dataset.phase===slides[page].dataset.phase));
 $('#counter').textContent=String(page+1).padStart(2,'0')+' / '+slides.length;
 history.replaceState(null,'','#'+slides[page].id);
}
function theme(){
 const light=document.documentElement.dataset.theme!=='light';
 document.documentElement.dataset.theme=light?'light':'dark';
 const folder=new URL('.',document.querySelector('script[src]').src);
 $('.word').src=new URL('word-'+(light?'light':'dark')+'.png',folder).href;
 $('#theme').textContent=light?'深色':'淺色';
}
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}
$('#fullscreen').onclick=full;$('#theme').onclick=theme;
$('#prev').onclick=()=>show(page-1);$('#next').onclick=()=>show(page+1);
tabs.forEach(t=>t.onclick=()=>show(slides.findIndex(s=>s.dataset.phase===t.dataset.phase)));
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
 const k=e.key.toLowerCase();
 if(k===' '&&e.target.closest('button,a'))return;
 if(['arrowright','arrowdown','pagedown','n',' '].includes(k)){e.preventDefault();show(page+1)}
 if(['arrowleft','arrowup','pageup','p'].includes(k)){e.preventDefault();show(page-1)}
 if(k==='l')theme();if(k==='f')full();
});
function resize(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/720))}
addEventListener('resize',resize);resize();
function fromHash(){show(slides.findIndex(s=>'#'+s.id===location.hash))}
addEventListener('hashchange',fromHash);fromHash();
