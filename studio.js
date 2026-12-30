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

const platformNames={'mac-arm':'macOS · Apple Silicon','mac-intel':'macOS · Intel','android':'Android · ARM64','windows':'Windows · x64','linux':'Linux · x86_64'};
const hints={
 'mac-arm':['Для компьютеров Mac серии M.','For Apple Silicon Macs.'],
 'mac-intel':['Для Intel Mac с macOS 10.13 или новее.','For Intel Macs with macOS 10.13 or later.'],
 android:['Android 8 или новее.','Android 8 or later.'],
 windows:['Распакуйте всю папку перед запуском.','Extract the entire folder before launching.'],
 linux:['Для Wayland нужен XWayland.','Wayland requires XWayland.']
};
let catalog,channel;
function renderBuilds(){
 if(!catalog)return;
 const lang=document.documentElement.lang,en=lang==='en',group=catalog.channels[channel];
 const list=get('#builds');list.replaceChildren();
 for(const button of all('[data-channel]'))button.setAttribute('aria-pressed',String(button.dataset.channel===channel));
 function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;}
 function valid(item){return item&&/^https:\/\/github\.com\/sinitsinmike\/Crawfish-Studio-Site\/releases\/download\/[\w.-]+\/[\w.-]+$/.test(item.url)&&/^[a-f0-9]{64}$/.test(item.sha256);}
 for(const [key,title] of Object.entries(platformNames)){
  const item=group[key];if(!valid(item))continue;
  const card=add(list,'article','');
  add(card,'small',item.version+' '+(item.label||channel)+' · B'+item.build+' · '+item.date);
  add(card,'h3',title);
  add(card,'p',hints[key][+en]+' '+(item[lang]||''));
  if(item.issues)add(card,'p',(en?'Known issues — ':'Известные проблемы — ')+item.issues);
  const link=add(card,'a','↓ '+(en?'Download':'Скачать')+' · '+(item.file.endsWith('.tar.gz')?'TAR.GZ':item.file.split('.').pop().toUpperCase())+' · '+Math.ceil(item.bytes/1048576)+' MiB');
  link.href=item.url;link.className='cta';
  const details=add(card,'details','');add(details,'summary','SHA-256');add(details,'code',item.sha256);
 }
 if(!list.children.length)add(list,'p',en?'No releases in this channel yet.':'В этом канале пока нет выпусков.');
 const archive=get('#archive div');archive.replaceChildren();
 let previous='';
 for(const item of catalog.history.filter(valid)){
  const label=item.label||item.channel;
  if(label!==previous){
   add(archive,'h3',item.version+' · '+label);
   previous=label;
   if(item.version==='0.1.20')add(archive,'a',en?'User guide (PDF)':'Руководство (PDF)').href='guides/beta12/Crawfish-Studio-User-Guide-'+(en?'EN':'RU')+'.pdf';
  }
  const entry=add(archive,'p','');add(entry,'a',platformNames[item.platform]+' · '+item.version+' '+(item.label||item.channel)+' · B'+item.build).href=item.url;
 }
 get('#archive').hidden=!archive.children.length;
}
for(const btn of all('[data-channel]'))btn.onclick=()=>{channel=btn.dataset.channel;renderBuilds();};
for(const btn of all('[data-lang]'))btn.addEventListener('click',renderBuilds);
fetch('builds.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
 if(data.schema!==1||!Array.isArray(data.history))return;
 channel=['stable','beta','alpha'].find(c=>Object.keys(data.channels[c]).length);
 if(!channel)return;
 catalog=data;renderBuilds();get('#channels').hidden=false;
}).catch(()=>{get('#catalogFallback').hidden=false;});
