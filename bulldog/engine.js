(()=>{'use strict';
const STOP=new Set(['объясни','расскажи','пожалуйста','почему','как','что','такое','найди','найти','реши','задача','формула','помоги','мне','это','для','если','когда','будет','равен','равна','тему','тема','не','понимаю','про','об','чем','между','сравни','отличается','отличаются','разница','разницу','в','на','и','а','но','или','ли','по','из','при','над','под','к','с','со']);
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9μρ]+/gi,' ').replace(/\s+/g,' ').trim()}
function stemMatch(a,b){if(a===b)return true;if(Math.min(a.length,b.length)>=5&&(a.startsWith(b)||b.startsWith(a)))return true;return false}
function score(query,t){const n=norm(query),title=norm(t.title);let s=0;if(n===title)s+=140;else if(title.length>4&&n.includes(title))s+=100;
const fields=[...(t.aliases||[]),...(t.keywords||[])];for(const p of fields){const x=norm(p);if(!x)continue;if(n===x)s=Math.max(s,125);else if(x.length>5&&n.includes(x))s+=34}
const qwords=n.split(' ').filter(x=>x.length>3&&!STOP.has(x));const corpus=norm([t.title,...fields].join(' ')).split(' ').filter(x=>x.length>3&&!STOP.has(x));let hits=0;for(const w of new Set(qwords)){if(corpus.some(x=>stemMatch(w,x)))hits++}s+=Math.min(hits*9,36);
return s}
function matches(query,topics){return topics.map(t=>({t,s:score(query,t)})).filter(x=>x.s>=13).sort((a,b)=>b.s-a.s)}
function multiIntent(query,found){const n=norm(query);const explicit=/(^| )(и|а также|плюс|сравни|разниц\w*|отлич\w*|оба|обе|двух|две)( |$)/i.test(n)||/(последовательн\w*.*параллельн\w*|параллельн\w*.*последовательн\w*)/i.test(n);return explicit&&found.length>=2}
window.BulldogEngine={norm,score,matches,multiIntent};
})();