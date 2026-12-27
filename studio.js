const all=q=>[...document.querySelectorAll(q)],get=q=>document.querySelector(q);
const translations=all('body *').filter(el=>!el.childElementCount&&el.textContent.includes('|')).map(el=>[el,el.textContent.split('|')]);
for(const card of all('[data-shot]')){
 const btn=document.createElement('button');
 btn.className='screen';btn.dataset.image=card.dataset.shot;
 btn.innerHTML='<img loading="lazy" alt=""><b aria-hidden="true">⤢</b>';
 card.prepend(btn);
}
const modal=get('dialog'),hero=get('.showcase .screen');
function refresh(){
 const lang=document.documentElement.lang;
 for(const btn of all('[data-image]')){
  const img=btn.querySelector('img');
  const label=btn===hero?get('[data-pic][aria-pressed=true]').textContent:btn.parentElement.querySelector('h3')?.textContent || 'WAV';
  img.src='screens/'+lang+'/'+btn.dataset.image+'.png';img.alt=label;
  btn.setAttribute('aria-label',(lang==='ru'?'Увеличить · ':'Enlarge · ')+label);
 }
}
function language(lang){
 document.documentElement.lang=lang;
 for(const [el,pair] of translations)el.textContent=pair[lang==='en'?1:0];
 for(const b of all('[data-lang]'))b.setAttribute('aria-pressed',b.dataset.lang===lang);
 refresh();
}
for(const btn of all('[data-lang]'))btn.onclick=()=>{
 const url=new URL(location);url.searchParams.set('lang',btn.dataset.lang);if(url.hash==='#en')url.hash='';
 history.replaceState(null,'',url);language(btn.dataset.lang);
};
for(const tab of all('[data-pic]'))tab.onclick=()=>{
 for(const t of all('[data-pic]'))t.setAttribute('aria-pressed',t===tab);
 hero.dataset.image=tab.dataset.pic;refresh();
};
for(const b of all('[data-image]'))b.onclick=()=>{
 const source=b.querySelector('img');get('dialog img').src=source.src;get('dialog img').alt=source.alt;modal.showModal();
};
modal.onclick=()=>modal.close();
language(location.hash==='#en'||new URLSearchParams(location.search).get('lang')==='en'?'en':'ru');
