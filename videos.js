"use strict";
// Add only published, edited long YouTube episodes. Newest first.
const episodes = [
 {id:"mjQlPlfRd2k",number:"01",date:"21.12.2026",duration:"35:14",title:"КАК МЫ СОЗДАЛИ СВОЁ ПОСЕЛЕНИЕ В ROB RUN | SKUFF",description:"Замесы, командная игра, лут и разговоры. Как мы добрались до собственного поселения.",cover:"./episode-01.webp"}
];
const list = document.getElementById("video-list");
function node(tag, cls, value){const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el}
for(const ep of episodes){
 if(!/^[A-Za-z0-9_-]{11}$/.test(ep.id))continue;
 const article=node("article","episode");
 const player=node("div","episode-player");
 const button=node("button");button.type="button";button.setAttribute("aria-label","Воспроизвести: "+ep.title);
 const image=node("img");image.src=ep.cover;image.alt="";image.width=1280;image.height=720;image.loading=ep===episodes[0]?"eager":"lazy";
 const symbol=node("span","play-symbol","▶");symbol.setAttribute("aria-hidden","true");button.append(image,symbol,node("span","duration",ep.duration));player.append(button);
 button.addEventListener("click",()=>{const frame=node("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+ep.id;frame.title=ep.title;frame.allow="encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";player.replaceChildren(frame);frame.focus()},{once:true});
 const copy=node("div","episode-copy");copy.append(node("p","eyebrow","Выпуск "+ep.number+" / "+ep.date+" / "+ep.duration),node("h3","",ep.title),node("p","",ep.description));
 const link=node("a","btn outline","Смотреть на YouTube ↗");link.href="https://www.youtube.com/watch?v="+ep.id;link.target="_blank";link.rel="noopener noreferrer";copy.append(link);article.append(player,copy);list.append(article)
}
