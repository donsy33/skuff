"use strict";
const list = Array.isArray(window.SKUFF_NEWS) ? window.SKUFF_NEWS : [];
const node=(tag,value,cls)=>{const a=document.createElement(tag);if(value)a.textContent=value;if(cls)a.className=cls;return a;};
const container=document.querySelector("#news-items"), more=document.querySelector("#more");
let expanded=false;
const covers={"398169224348959297":"art-0.webp","717924069889018095":"art-3.webp","717924069889016697":"art-1.webp","717924069889016062":"art-2.webp"};
function paint(){
 container.replaceChildren();
 for(const post of (expanded?list:list.slice(0,3))){
  if(!/^\d+$/.test(post.id))continue;
  const card=node("details",null,"card"), summary=node("summary"), img=node("img",null,"cover"), text=node("div"), body=node("div",null,"storybody");
  img.src="./"+(covers[post.id]||"art-0.webp");img.alt="";img.loading="lazy";
  text.append(node("span",post.tag+" · "+post.date,"cardmeta"),node("strong",post.title,"headline"));summary.append(img,text);card.append(summary);
  for(const p of post.body)body.append(node("p",p));const link=node("a","Оригинал в Steam");link.href="https://store.steampowered.com/news/app/4262460/view/"+post.id+"?l=russian";link.target="_blank";link.rel="noopener noreferrer";body.append(link);card.append(body);container.append(card);
 }
 more.hidden=list.length<=3;more.textContent=expanded?"Свернуть":"Все новости";more.setAttribute("aria-expanded",String(expanded));
}
more.addEventListener("click",()=>{expanded=!expanded;paint()});paint();
// Галерея реальных игровых кадров, пополняется скриншотами клана.
const gallery=[{src:"gallery-new-year-2027.jpg",alt:"Праздничный стол в ROB RUN: конфетти и леденец",title:"Новогодний лут с душком",caption:"Праздничный стол накрыт. С наступающим 2027-м! Пусть лут будет золотым, а подарки — чуть удачнее этих."}];
const modal=document.querySelector("#gallery"), image=document.querySelector("#gallery-image"), caption=document.querySelector("#gallery-caption");let index=0;
function show(d){index=(index+d+gallery.length)%gallery.length;const frame=gallery[index];image.src="./"+frame.src;image.alt=frame.alt;caption.textContent=frame.title+" · "+frame.caption;document.querySelector("#prev").hidden=gallery.length<2;document.querySelector("#next").hidden=gallery.length<2;}
document.querySelectorAll("[data-gallery]").forEach(b=>b.addEventListener("click",()=>{show(0);modal.showModal()}));
document.querySelector("#close").addEventListener("click",()=>modal.close());
document.querySelector("#prev").addEventListener("click",()=>show(-1));document.querySelector("#next").addEventListener("click",()=>show(1));
modal.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(-1);if(e.key==="ArrowRight")show(1);});
modal.addEventListener("click",e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
