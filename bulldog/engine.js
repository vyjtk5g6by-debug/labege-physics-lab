(()=>{'use strict';
const STOP=new Set(['объясни','расскажи','пожалуйста','почему','как','что','такое','найди','найти','реши','задача','формула','помоги','мне','это','для','если','когда','будет','равен','равна','тему','тема','не','понимаю','про','об','чем','между','сравни','отличается','отличаются','разница','разницу','в','на','и','а','но','или','ли','по','из','при','над','под','к','с','со']);
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9μρ]+/gi,' ').replace(/\s+/g,' ').trim()}
function stem(w){return w.replace(/(иями|ями|ами|ием|ого|ему|ому|ыми|ими|ая|яя|ое|ее|ые|ие|ую|юю|ого|его|ому|ему|ых|их|ым|им|ой|ей|ом|ем|ов|ев|ам|ям|ах|ях|а|я|ы|и|е|у|ю|ь)$/,'')}
function stemMatch(a,b){if(a===b)return true;const x=stem(a),y=stem(b);return x.length>=3&&y.length>=3&&(x===y||x.startsWith(y)||y.startsWith(x))}
function score(query,t){const n=norm(query),title=norm(t.title),qset=n.split(' ');let s=0;if(n===title)s+=140;else if(title.length>=4&&(title.includes(' ')?n.includes(title):(qset.length===1&&qset.includes(title))))s+=100;
const fields=[...(t.aliases||[]),...(t.keywords||[])];for(const p of fields){const x=norm(p);if(!x)continue;if(n===x)s=Math.max(s,125);else if(x.length>5&&n.includes(x))s+=34}
const qwords=n.split(' ').filter(x=>x.length>2&&!STOP.has(x));const corpus=norm([t.title,...fields].join(' ')).split(' ').filter(x=>x.length>2&&!STOP.has(x));let hits=0;for(const w of new Set(qwords)){if(corpus.some(x=>stemMatch(w,x)))hits++}s+=Math.min(hits*13,52);return s}
function matches(query,topics){return topics.map(t=>({t,s:score(query,t)})).filter(x=>x.s>=13).sort((a,b)=>b.s-a.s)}
function detectConcepts(query,topics){
const qwords=norm(query).split(' ').filter(w=>w.length>3&&!STOP.has(w));
const generic=new Set(['соединение','проводников','проводник','тело','тел','формула','закон','физика','явление','движение','сила','энергия','насыщенный','ненасыщенный','пар','оптический','оптические','приборы']);
const found=[];
for(const t of topics){
 let best=0;
 for(const label of [t.title,...(t.aliases||[])].map(norm)){
  const words=[...new Set(label.split(' ').filter(w=>w.length>3&&!STOP.has(w)&&!generic.has(w)))];
  if(!words.length)continue;
  const hits=words.filter(w=>qwords.some(q=>stem(q)===stem(w)));
  if(words.length===1&&hits.length===1&&words[0].length>=7)best=Math.max(best,100);
  else if(words.length>=2&&hits.length===words.length)best=Math.max(best,100+hits.length);
 }
 if(best)found.push({t,s:best});
}
return found.sort((a,b)=>b.s-a.s);
}
function multiIntent(query,found,topics){
const n=norm(query);
const explicit=/(^| )(и|а также|плюс|сравни|разниц\w*|отлич\w*|оба|обе|двух|две)( |$)/i.test(n);
const concepts=topics?detectConcepts(query,topics):found;
return explicit&&concepts.length>=2&&!(concepts[0].s>=concepts[1].s+2);
}
function multiMatches(query,topics){
const detected=detectConcepts(query,topics);
if(detected.length>=2){if(detected[0].s>=detected[1].s+2)return detected.slice(0,1);return detected.slice(0,4)}
const raw=norm(query);
let segments=raw.split(/\s+(?:и|а также|плюс)\s+/).map(x=>x.trim()).filter(x=>x.length>=3);
if(segments.length<2&&/(разниц|отлич|сравн)/.test(raw))segments=raw.split(/\s+от\s+/).map(x=>x.trim()).filter(x=>x.length>=3);
const picked=[];
for(const part of segments){const best=matches(part,topics)[0];if(best&&!picked.some(x=>x.t.id===best.t.id))picked.push(best)}
if(picked.length>=2)return picked.slice(0,4);
const all=matches(query,topics);return all.filter(x=>x.s>=all[0].s*.35).slice(0,4);
}

window.BulldogEngine={norm,score,matches,multiIntent,multiMatches};
})();