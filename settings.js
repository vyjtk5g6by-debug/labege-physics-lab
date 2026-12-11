(() => {
 'use strict';
 const KEY='labege-user-settings-v2';
 const defaults={theme:'pink',textSize:'normal',density:'comfortable',animations:true,contrast:false,largeControls:false,hints:true,explanations:true};
 const valid={theme:['pink','blue','green','purple','light','dark'],textSize:['small','normal','large'],density:['comfortable','compact']};
 let settings={...defaults};
 try { const saved=JSON.parse(localStorage.getItem(KEY)||'{}'); for(const k of Object.keys(defaults)){ if(typeof saved[k]===typeof defaults[k] && (!valid[k]||valid[k].includes(saved[k]))) settings[k]=saved[k]; } } catch {}
 const $=(s)=>document.querySelector(s);
 const panel=$('#settingsPanel');
 function apply(){
  const root=document.documentElement;
  root.dataset.theme=settings.theme; root.dataset.textSize=settings.textSize; root.dataset.density=settings.density;
  root.dataset.animations=String(settings.animations); root.dataset.contrast=String(settings.contrast); root.dataset.largeControls=String(settings.largeControls);
  document.body.dataset.showHints=String(settings.hints); document.body.dataset.showExplanations=String(settings.explanations);
  document.querySelectorAll('[data-setting]').forEach(el=>{const v=settings[el.dataset.setting]; if(el.type==='checkbox') el.checked=!!v; else if(v!==undefined) el.value=v;});
 }
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(settings));}catch{}}
 function open(){
  if(!panel) return;
  panel.classList.remove('hidden'); panel.removeAttribute('hidden'); panel.style.setProperty('display','grid','important');
  panel.setAttribute('aria-hidden','false'); document.body.classList.add('settings-open');
  const close=$('#settingsClose'); if(close) close.focus();
 }
 function close(){
  if(!panel) return;
  panel.style.setProperty('display','none','important'); panel.classList.add('hidden');
  panel.setAttribute('aria-hidden','true'); document.body.classList.remove('settings-open');
  const trigger=$('#settingsButton'); if(trigger) trigger.focus();
 }
 document.addEventListener('click',e=>{
  const target=e.target instanceof Element?e.target:e.target.parentElement;
  if(target?.closest('#settingsButton')){e.preventDefault();open();return;}
  if(target?.closest('#settingsClose')||target===panel){close();return;}
  if(target?.closest('#settingsReset')){settings={...defaults};persist();apply();const status=$('#settingsStatus');if(status)status.textContent='Настройки сброшены';}
 });
 document.addEventListener('change',e=>{
  const el=e.target instanceof Element?e.target.closest('[data-setting]'):null;if(!el)return;
  settings[el.dataset.setting]=el.type==='checkbox'?el.checked:el.value;persist();apply();
  const status=$('#settingsStatus');if(status)status.textContent='Изменения сохранены';
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&!panel.classList.contains('hidden'))close();});
 if(panel){panel.classList.add('hidden');panel.style.setProperty('display','none','important');panel.setAttribute('aria-hidden','true');}
 apply();
})();