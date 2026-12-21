'use strict';
(() => {
  const data = window.SKUFF_SUPPLY_DATA;
  if (!data || !Array.isArray(data.vendors) || !Array.isArray(data.barters)) return;
  const byId = id => document.getElementById(id);
  const node = (tag, cls, text) => {const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e;};
  const number = new Intl.NumberFormat('ru-RU');
  const collator = new Intl.Collator('ru', {numeric:true,sensitivity:'base'});
  const normalize = value => String(value??'').toLocaleLowerCase('ru').replace(/ё/g,'е').normalize('NFKC').trim();
  const includes = (query, values) => normalize(query).split(/\s+/).filter(Boolean).every(token => normalize(values.join(' ')).includes(token));
  const categoryOrder = ['Документы','Снаряжение','Оружие','Модификации оружия','Транспорт','Мебель и хранение','Постройки','Производство'];
  const rank = v => categoryOrder.indexOf(v)>=0 ? categoryOrder.indexOf(v) : categoryOrder.length;
  const countBy = new Map();data.vendors.forEach(v=>countBy.set(v.category,(countBy.get(v.category)||0)+1));
  const category = byId('vendor-category');
  [...countBy.keys()].sort((a,b)=>rank(a)-rank(b)||collator.compare(a,b)).forEach(c=>{const o=node('option','',`${c} (${countBy.get(c)})`);o.value=c;category.append(o);});
  const vendorInput=byId('vendor-query'),vendorTier=byId('vendor-tier'),vendorSort=byId('vendor-sort'),vendorList=byId('vendor-list');
  const barterInput=byId('barter-query'),barterSort=byId('barter-sort'),barterList=byId('barter-list');
  const vendorTab=byId('vendor-tab'),barterTab=byId('barter-tab');
  const tabs=[vendorTab,barterTab];let page=0;const pageSize=24;let selected='vendor';
  function showTab(target,updateHash=true){
    selected=target==='barter'?'barter':'vendor';
    tabs.forEach(t=>{const active=t.id===`${selected}-tab`;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;byId(t.getAttribute('aria-controls')).hidden=!active;});
    if(updateHash && history.replaceState)history.replaceState(null,'',selected==='barter'?'#barters':'#supplies');
  }
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>showTab(i?'barter':'vendor'));tab.addEventListener('keydown',e=>{let idx=i;if(e.key==='ArrowRight'||e.key==='ArrowLeft')idx=1-i;else if(e.key==='Home')idx=0;else if(e.key==='End')idx=1;else return;e.preventDefault();showTab(idx?'barter':'vendor');tabs[idx].focus();});});
  window.addEventListener('hashchange',()=>showTab(location.hash==='#barters'?'barter':'vendor',false));
  function jumpToVendor(dep){
    showTab('vendor');vendorInput.value=`id:${dep.id}`;category.value='';vendorTier.value='';vendorSort.value='branch';page=0;renderVendors();vendorInput.focus({preventScroll:true});
  }
  function vendorMatches(v){
    const q=normalize(vendorInput.value);
    if(q.startsWith('id:')?normalize(v.id)!==q.slice(3).trim():!includes(q,[v.name,v.alt,v.id,v.category,...v.requires.map(d=>d.name)]))return false;
    if(category.value && v.category!==category.value)return false;
    if(vendorTier.value!=='' && v.tier!==Number(vendorTier.value))return false;
    return true;
  }
  function vendorCard(v){
    const card=node('article','supply-entry');card.dataset.vendorId=v.id;
    const top=node('div','supply-card-top');top.append(node('span','supply-category',v.category),node('span','supply-tier',v.tier===0?'Уровень 0':'Уровень '+v.tier));card.append(top,node('h3','',v.name));
    if(v.alt && normalize(v.alt)!==normalize(v.name))card.append(node('span','supply-en',v.alt));
    const price=node('div','supply-price');price.append(node('strong','',v.price===0?'0':number.format(v.price)),node('small','',v.coins?`Наличные · монеты ${number.format(v.coins)}`:'Игровые наличные'));card.append(price);
    if(v.years>0)card.append(node('span','supply-years',`Требуемый тюремный срок: ${number.format(v.years)} (игровые годы)`));
    const req=node('div','supply-req');req.append(node('p','',v.requires.length?'Предварительное открытие:':'Без предварительного открытия'));
    v.requires.forEach(d=>{if(d.listed){const b=node('button','supply-dep',`${d.name} →`);b.type='button';b.setAttribute('aria-label',`Показать предварительную позицию ${d.name}`);b.addEventListener('click',()=>jumpToVendor(d));req.append(b);}else{req.append(node('p','supply-dep-note',`${d.name} · связь из данных, позиция отдельно не подтверждена`));}});
    card.append(req);return card;
  }
  function renderVendors(){
    const list=data.vendors.filter(vendorMatches);const mode=vendorSort.value;
    list.sort((a,b)=>mode==='price-asc'?a.price-b.price||collator.compare(a.name,b.name):mode==='price-desc'?b.price-a.price||collator.compare(a.name,b.name):mode==='name'?collator.compare(a.name,b.name):mode==='tier'?a.tier-b.tier||rank(a.category)-rank(b.category)||collator.compare(a.name,b.name):rank(a.category)-rank(b.category)||a.tier-b.tier);
    const pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(Math.max(0,page),pages-1);const start=page*pageSize,end=Math.min(start+pageSize,list.length);
    vendorList.replaceChildren(...list.slice(start,end).map(vendorCard));
    byId('vendor-status').textContent=`Найдено ${number.format(list.length)} из ${number.format(data.vendors.length)}`;
    byId('vendor-page').textContent=list.length?`${start+1}–${end} из ${number.format(list.length)} · стр. ${page+1}/${pages}`:'Страниц нет';
    byId('vendor-prev').disabled=page===0;byId('vendor-next').disabled=page>=pages-1;byId('vendor-empty').hidden=Boolean(list.length);
  }
  const onVendorFilter=()=>{page=0;renderVendors();};
  vendorInput.addEventListener('input',onVendorFilter);[category,vendorTier,vendorSort].forEach(el=>el.addEventListener('change',onVendorFilter));
  byId('vendor-reset').addEventListener('click',()=>{vendorInput.value='';category.value='';vendorTier.value='';vendorSort.value='branch';onVendorFilter();});
  byId('vendor-prev').addEventListener('click',()=>{page--;renderVendors();vendorList.scrollIntoView({block:'start'});});byId('vendor-next').addEventListener('click',()=>{page++;renderVendors();vendorList.scrollIntoView({block:'start'});});
  function itemMeta(item){const row=node('span','barter-meta');if(item.rarity && item.id!=='cash_1'){const rarity=node('span',`barter-rarity rarity-${item.rarity}`);rarity.append(node('i','rarity-dot'),document.createTextNode(item.rarity));row.append(rarity);}if(item.full)row.append(node('span','barter-full','Заполненный'));return row;}
  function barterCard(r){
    const card=node('article','barter-card');card.dataset.barterId=r.id;card.append(node('span','barter-index',`ОБМЕН ${String(data.barters.indexOf(r)+1).padStart(2,'0')}`));
    const header=node('div','barter-result');header.append(node('span','barter-caption','Получить'),node('h3','',r.out.name),itemMeta(r.out));card.append(header,node('span','barter-caption','Отдать'));
    const ul=node('ul','barter-inputs');r.in.forEach(item=>{const li=node('li');const content=node('div','barter-item');content.append(node('span','barter-item-name',item.name),itemMeta(item));li.append(content,node('strong','barter-count',item.id==='cash_1'?number.format(item.amount):`×${number.format(item.amount)}`));ul.append(li);});card.append(ul);return card;
  }
  function renderBarters(){
    const list=data.barters.filter(r=>includes(barterInput.value,[r.id,...[r.out,...r.in].flatMap(x=>[x.name,x.alt,x.id,x.rarity,x.full?'заполненный full':''])]));
    if(barterSort.value==='name')list.sort((a,b)=>collator.compare(a.out.name,b.out.name));else if(barterSort.value==='cash-asc')list.sort((a,b)=>(a.in.find(x=>x.id==='cash_1')?.amount||0)-(b.in.find(x=>x.id==='cash_1')?.amount||0));
    barterList.replaceChildren(...list.map(barterCard));byId('barter-status').textContent=`Найдено ${list.length} из ${data.barters.length}`;byId('barter-empty').hidden=Boolean(list.length);
  }
  barterInput.addEventListener('input',renderBarters);barterSort.addEventListener('change',renderBarters);byId('barter-reset').addEventListener('click',()=>{barterInput.value='';barterSort.value='default';renderBarters();});
  showTab(location.hash==='#barters'?'barter':'vendor',false);renderVendors();renderBarters();
})();
