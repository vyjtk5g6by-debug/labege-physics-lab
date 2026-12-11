(() => {
 const KEY='labege-user-settings-v1';
 const defaults={theme:'pink',textSize:'normal',density:'comfortable',animations:true,contrast:false,largeControls:false,hints:true,explanations:true};
 let settings={...defaults};try{settings={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
 const panel=document.getElementById('settingsPanel');
 function apply(){const r=document.documentElement;r.dataset.theme=settings.theme;r.dataset.textSize=settings.textSize;r.dataset.density=settings.density;r.dataset.animations=String(settings.animations);r.dataset.contrast=String(settings.contrast);r.dataset.largeControls=String(settings.largeControls);document.body.dataset.showHints=String(settings.hints);document.body.dataset.showExplanations=String(settings.explanations);document.querySelectorAll('[data-setting]').forEach(el=>{if(el.type==='checkbox')el.checked=!!settings[el.dataset.setting];else el.value=settings[el.dataset.setting]})}
 function close(){if(!panel)return;panel.classList.add('hidden');panel.style.display='none';panel.setAttribute('aria-hidden','true');}
 function open(){if(!panel)return;panel.classList.remove('hidden');panel.style.display='grid';panel.setAttribute('aria-hidden','false');document.getElementById('settingsClose')?.focus()}
 document.addEventListener('click',e=>{if(e.target.closest('#settingsButton')){e.preventDefault();open()}else if(e.target.closest('#settingsClose')||e.target===panel){close()}else if(e.target.closest('#settingsReset')){settings={...defaults};try{localStorage.setItem(KEY,JSON.stringify(settings))}catch{}apply();const s=document.getElementById('settingsStatus');if(s)s.textContent='Настройки возвращены к исходным'}});
 document.addEventListener('change',e=>{const el=e.target.closest('[data-setting]');if(!el)return;settings[el.dataset.setting]=el.type==='checkbox'?el.checked:el.value;try{localStorage.setItem(KEY,JSON.stringify(settings))}catch{}apply();const s=document.getElementById('settingsStatus');if(s){s.textContent='Изменения сохранены на этом устройстве';s.classList.add('visible')}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 if(panel){panel.classList.add('hidden');panel.style.display='none'}apply();
})();