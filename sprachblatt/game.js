import {threshold} from './culture.js';
import {esc,fmt,shuffle,accepts,get,put,points,award,uid,mistakes,savedWords,go,announce,openModal} from './core.js';
import {icon} from './icons.js';
import {modes,typeNames,pictureTasks,archiveScenes,listeningGaps,visualChoices,imageNames} from './modes.js';
import {speak,listen,stopSpeech,canRecognize} from './speech.js';
let s,lessons=[],rewards=[],vocabulary=[],updatePoints,clock,pairLeft=null;
const main=()=>document.getElementById('main');
const task=()=>s.tasks[s.index];
const save=()=>put('active',s);
export function initGame(course,catalog,words,update){lessons=course;rewards=catalog;vocabulary=words;updatePoints=update}
const taskId=t=>t.lesson+'.'+t.index;
const pool=()=>lessons.flatMap(l=>l.tasks.map((t,index)=>({...t,lesson:l.id,index,level:l.level})));
function lexicalRound(){
 const memory=get('vocab',{}),now=Date.now(),fresh=[],due=[];
 // Reading, reverse lookup, written recall and listening have separate review schedules.
 for(let unit=0;unit<vocabulary.length*4;unit++){
   const data=memory[unit];if(!data)fresh.push(unit);else if(data.next<=now)due.push(unit);
 }
 due.sort((a,b)=>memory[a].next-memory[b].next);
 const chosen=[],seen=new Set();
 function pick(units,limit){if(chosen.length>=limit)return;for(const u of units){const word=Math.floor(u/4);if(!seen.has(word)){seen.add(word);chosen.push(u)}if(chosen.length>=limit)break}}
 pick(due,4);pick(shuffle(fresh.slice(0,100)),10);
 if(chosen.length<10){pick(due,10)}
 if(!chosen.length){chosen.push(...Object.keys(memory).sort((a,b)=>memory[a].next-memory[b].next).slice(0,10).map(Number))}
 return shuffle(chosen).map(unit=>{
   const row=vocabulary[Math.floor(unit/4)],form=unit%4,dir=form===1||form===2?1:0,answer=row[1-dir];
   if(form===2)return {type:'translation',unit,instruction:'Rufe den deutschen Ausdruck ab.',prompt:row[1],answers:[row[0]],explanation:row[0]+' — '+row[1]};
   const choices=new Set([answer]);while(choices.size<4){const alternative=vocabulary[Math.floor(Math.random()*vocabulary.length)][1-dir];if(alternative.toLowerCase()!==answer.toLowerCase())choices.add(alternative)}
   if(form===3)return {type:'radio',unit,instruction:'Höre den Ausdruck und wähle seine Bedeutung.',prompt:'Welche englische Bedeutung passt?',audio:row[0],options:[...choices],answers:[answer],explanation:row[0]+' — '+row[1]};
   return {type:'choice',unit,instruction:dir?'Finde den deutschen Ausdruck.':'Wähle die passende englische Bedeutung.',prompt:row[dir],options:[...choices],answers:[answer],explanation:row[0]+' — '+row[1]};
 });
}
function roundPool(mode,level){
 if(mode==='wortschatz')return lexicalRound();
 const all=pool(),filtered=all.filter(t=>level==='Alle'||t.level===level);
 const pairs=filtered.filter(t=>t.type==='match');
 const fallback=all.filter(t=>t.type==='match');
 const pickPairs=()=>shuffle(pairs.length?pairs:fallback);
 if(mode==='rueckblick')return shuffle(mistakes().map(m=>all.find(t=>t.lesson===m.lesson&&t.index===m.index)).filter(Boolean)).slice(0,12);
 if(mode==='wortliste')return shuffle(savedWords()).slice(0,12).map(w=>({type:'cloze',instruction:'Erinnere dich an den deutschen Wörterbucheintrag.',context:w.meaning,prompt:'Wie lautet der gespeicherte Ausdruck?',answers:[w.word],explanation:w.grammar||w.meaning}));
 if(mode==='hoerpaare')return pickPairs().slice(0,4).map(t=>({...t,type:'audioMatch',instruction:'Höre einen Ausdruck und finde seine Bedeutung.'}));
 if(mode==='tempo')return pickPairs().slice(0,5);
 if(mode==='stufen')return [0,1,2].flatMap(()=>shuffle(filtered.filter(t=>t.options)).slice(0,3));
 if(mode==='meister')return shuffle(filtered.filter(t=>!['match','speak'].includes(t.type))).slice(0,8);
 if(mode==='bildwahl')return shuffle(visualChoices);
 if(mode==='hoerluecke')return shuffle(listeningGaps);
 if(mode==='hoersatz')return shuffle(filtered.filter(t=>t.type==='dictation')).slice(0,6).map(t=>({...t,type:'tiles',instruction:'Setze den gehörten Satz aus Wörtern zusammen.',prompt:'Welche Wörter hörst du?'}));
 if(mode==='bild')return shuffle(pictureTasks);
 if(mode==='szene')return archiveScenes;
 const types=modes.find(m=>m[0]===mode)?.[5]||[];
 return shuffle(filtered.filter(t=>types.includes(t.type))).slice(0,8);
}
export function startGame(id,isMode=false,level='Alle'){
 const l=lessons.find(x=>x.id===id);
 if(!isMode&&!l)return;
 if(id==='studio'){go('studio');return}
 const tasks=isMode?roundPool(id,level):l.tasks.map((t,index)=>({...t,lesson:l.id,index,level:l.level}));
 if(!tasks.length){openModal(id==='rueckblick'?'Fehlerrunde':id==='wortliste'?'Meine Wörter':'Keine Aufgaben',id==='rueckblick'?'<p>Deine Fehlerrunde ist leer. Sobald du eine Kursaufgabe verfehlst, kannst du sie hier wiederholen.</p>':id==='wortliste'?'<p>Speichere im Wörterbuch einen Ausdruck mit „Merken“. Danach kannst du ihn hier üben.</p><a class="btn" href="#woerterbuch" data-act="close">Zum Wörterbuch</a>':'<p>Für dieses Format sind auf dem gewählten Niveau keine Aufgaben verfügbar. Wähle im Übungsatelier „Alle“.</p>');return}
 s={run:uid(),id,isMode,title:isMode?modes.find(m=>m[0]===id)[1]:l.title,tasks,index:0,score:0,wrong:0,deadline:id==='tempo'?Date.now()+60000:id==='stufen'?Date.now()+60000:0,finished:false,result:null};
 prepare();save();go('sitzung');
}
function prepare(){s.result=null;s.draft='';s.tilePick=[];s.matched=[];pairLeft=null;
 const t=task();if(!t)return;
 s.options=t.options?shuffle(t.options):null;s.tiles=t.type==='tiles'?shuffle(t.answers[0].split(/\s+/)):null;
 s.left=t.pairs?shuffle(t.pairs.map((_,i)=>i)):null;s.right=t.pairs?shuffle(t.pairs.map((_,i)=>i)):null}
export function gameOff(){clearInterval(clock);stopSpeech()}
export function showGame(){s=get('active');if(!s?.tasks?.length){go('uebungen');return}pairLeft=null;draw();tick();clearInterval(clock);if(s.deadline&&!s.finished)clock=setInterval(tick,400)}
function tick(){if(!s?.deadline||s.finished)return;const remaining=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));const el=document.getElementById('countdown');if(el)el.textContent=remaining+' s';if(!remaining)finish('Zeit abgelaufen')}
function finish(reason='Runde abgeschlossen'){clearInterval(clock);stopSpeech();s.finished=true;s.reason=reason;s.deadline=0;if(!s.isMode&&s.index>=s.tasks.length)put('done.'+s.id,true);save();draw()}
function addPoint(part=''){const p=points();if(award(s.run+'.'+s.index+part)){s.score++;updatePoints();const ids=rewards.flatMap((w,i)=>threshold(w,i)===p+1?[i]:[]);if(ids.length){s.prize=ids[ids.length-1];s.newPrize=s.prize;s.extraPrizes=ids.slice(0,-1)}}}
function renderEnd(){
 const lesson=lessons.find(l=>!s.isMode&&l.id===s.id),a=lesson?.atelier;
 main().innerHTML='<section class="session"><div class="task"><div class="task-body"><span class="endmark">'+icon('check')+'</span><div class="kicker">'+esc(s.title)+'</div><h1>'+esc(s.reason)+'</h1><p>'+fmt(s.score)+' '+(s.score===1?'Punkt':'Punkte')+' in dieser Runde · '+fmt(points())+' insgesamt.</p>'+(s.prize!=null?'<p class="starline">'+icon('award')+' Freigeschaltet: '+esc(rewards[s.prize].title)+'</p>':'')+(a?'<hr class="rule"><h2>Schreibatelier</h2><p class="prompt">'+esc(a.prompt)+'</p><textarea class="field" data-notes="'+esc(lesson.id)+'" aria-label="Dein eigener Text" placeholder="Dein Text …">'+esc(get('text.'+lesson.id,''))+'</textarea><span class="micro">Dein Entwurf wird beim Schreiben auf diesem Gerät gespeichert.</span><details><summary>Mit einem Mustertext vergleichen</summary><p class="context">'+esc(a.model)+'</p><ul>'+a.criteria.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul></details>':'')+(lesson?'<p><a class="textlink" target="_blank" rel="noopener" href="'+esc(lesson.source.url)+'">'+esc(lesson.source.label)+' '+icon('open')+'</a></p>':'')+'</div><div class="task-foot"><a class="textlink" href="#uebungen">Zum Übungsatelier</a>'+(s.isMode?'<button class="btn" data-act="mode" data-id="'+esc(s.id)+'">Noch eine Runde</button>':'<a class="btn" href="#lernraum">Zum Lernraum</a>')+'</div></div></section>'}
function audioButtons(t){if(!t.audio)return '';return '<div class="soundbar"><button class="btn secondary" data-game="hear">'+icon('volume')+' Anhören</button><button class="linkbutton" data-game="slow">Langsam</button></div>'+(t.type==='radio'||t.type==='dictation'?'<details><summary>Transkript anzeigen</summary><p>'+esc(t.audio)+'</p></details>':'')}
function matchHtml(t){return '<div class="matchcols">'+[s.left,s.right].map((order,col)=>'<div>'+order.map(i=>'<button class="choice '+(s.matched.includes(i)?'matched':'')+'" data-game="pair" data-col="'+col+'" data-i="'+i+'" '+(s.matched.includes(i)||s.result?'disabled':'')+' aria-pressed="'+(col===0&&i===pairLeft)+'">'+(col===0&&t.type==='audioMatch'?icon('volume')+' Ton '+(s.left.indexOf(i)+1):esc(t.pairs[i][col]))+'</button>').join('')+'</div>').join('')+'</div><p id="pair-status" class="micro spaced" role="status">'+s.matched.length+' von '+t.pairs.length+' Paaren</p>'}
function responseHtml(t){
 if(t.pairs)return matchHtml(t);
 if(t.type==='visual')return '<div class="visual-options">'+s.options.map((o,i)=>'<button class="choice" data-game="choose" data-i="'+i+'" aria-pressed="'+(s.draft===o)+'" '+(s.result?'disabled':'')+'><img src="assets/'+esc(o)+'" alt="'+esc(imageNames[o])+'"></button>').join('')+'</div>';
 if(s.options)return '<div class="choices">'+s.options.map((o,i)=>'<button class="choice" data-game="choose" data-i="'+i+'" aria-pressed="'+(s.draft===o)+'" '+(s.result?'disabled':'')+'><span class="choice-index">'+(i+1)+'</span>'+esc(o)+'</button>').join('')+'</div>';
 if(s.tiles)return '<div class="selected-tiles" aria-label="Dein Satz">'+(s.tilePick.length?s.tilePick.map(i=>'<button class="tile" data-game="untile" data-i="'+i+'" '+(s.result?'disabled':'')+'>'+esc(s.tiles[i])+'</button>').join(''):'<span class="micro">Tippe die Wörter der Reihe nach an.</span>')+'</div><div class="wordtiles">'+s.tiles.map((w,i)=>s.tilePick.includes(i)?'':'<button class="tile" data-game="tile" data-i="'+i+'" '+(s.result?'disabled':'')+'>'+esc(w)+'</button>').join('')+'</div>';
 return '<div class="fieldstack">'+(t.type==='speak'?'<div class="soundbar"><button class="btn secondary" data-game="mic" '+(s.result?'disabled':'')+'>'+icon('mic')+' Einsprechen</button><span class="micro" id="mic-status" role="status">'+(canRecognize()?'Du kannst die erkannte Abschrift bearbeiten.':'Du kannst den Satz laut lesen und anschließend tippen.')+'</span></div>':'')+'<textarea class="field" id="answer" aria-label="Deine Antwort" placeholder="Deine Antwort …" '+(s.result?'disabled':'')+'>'+esc(s.draft)+'</textarea></div>'}
function feedback(t){if(!s.result)return '';const ok=s.result==='correct';return '<div class="feedback '+(ok?'':'wrong')+'" role="status"><strong>'+(ok?(t.pairs?'Alle Paare gefunden.':'Richtig · +1 Punkt'):s.result==='skipped'?'Übersprungen':t.type==='translation'?'Mit der Musterlösung vergleichen':'Noch einmal ansehen')+'</strong>'+(!ok&&!t.pairs?'<p>Musterlösung: '+esc(t.type==='visual'?imageNames[t.answers[0]]:t.answers[0])+'</p>':'')+'<p>'+esc(t.explanation)+'</p>'+(s.result==='wrong'&&t.type==='translation'?'<button class="linkbutton" data-game="equivalent">Meine Übersetzung ist sinngleich</button>':'')+(s.newPrize!=null?[s.newPrize,...(s.extraPrizes||[])].map(i=>'<button class="linkbutton" data-act="reward" data-i="'+i+'">'+icon('award')+' Jetzt öffnen: '+esc(rewards[i].title)+'</button>').join('')+' <button class="linkbutton" data-game="defer">Später ansehen</button>':'')+'</div>'}
function draw(){
 if(s.finished){renderEnd();return}const t=task();const disabled=(!s.draft?.trim()&&!s.tilePick.length)||!!t.pairs;
 main().innerHTML='<section class="session"><div class="session-top"><a class="round" href="#lernraum" aria-label="Lektion pausieren">'+icon('close')+'</a><div class="meter"><i style="width:'+s.index/s.tasks.length*100+'%"></i></div><span class="micro">'+(s.index+1)+' / '+s.tasks.length+'</span>'+(s.deadline?'<strong id="countdown" class="starline"></strong>':'')+'</div><article class="task"><div class="task-body"><div class="kicker">'+esc(s.title)+' <i class="separator"></i> '+esc(typeNames[t.type])+'</div><h1>'+esc(t.instruction)+'</h1>'+(t.context?'<p class="context">'+esc(t.context)+'</p>':'')+(t.image?'<img class="task-image" alt="Historische Abbildung zur Aufgabe" src="assets/'+esc(t.image)+'">':'')+audioButtons(t)+'<p class="prompt">'+esc(t.prompt)+'</p>'+responseHtml(t)+feedback(t)+'</div><div class="task-foot"><span class="micro">'+(s.result?fmt(s.score)+' Punkte in dieser Runde':'<button class="linkbutton" data-game="skip">Überspringen</button>')+'</span>'+(s.result?'<button class="btn" data-game="next">'+(s.index===s.tasks.length-1?'Abschließen':'Weiter')+'</button>':t.pairs?'':'<button class="btn" data-game="check" '+(disabled?'disabled':'')+'>Prüfen</button>')+'</div></article></section>';
 if(s.deadline){const e=document.getElementById('countdown');if(e)e.textContent=Math.max(0,Math.ceil((s.deadline-Date.now())/1000))+' s'} }
function grade(result){
 if(s.result)return;const t=task();s.result=result;if(result==='correct'&&!t.pairs)addPoint();if(result==='wrong')s.wrong++;
 if(Number.isInteger(t.unit)){const memory=get('vocab',{}),prev=memory[t.unit]?.level||0;const stage=result==='correct'?Math.min(prev+1,5):0;memory[t.unit]={level:stage,next:Date.now()+[0,1,3,7,21,60][stage]*86400000};put('vocab',memory)}
 if(t.lesson){if(result==='correct')put('miss.'+taskId(t),null);else if(result==='wrong')put('miss.'+taskId(t),{lesson:t.lesson,index:t.index})}
 save();draw();document.querySelector('[data-game=next]')?.focus({preventScroll:true});announce(result==='correct'?'Richtig.':'Musterlösung angezeigt.')}
export function gameInput(el){if(el.dataset.notes){put('text.'+el.dataset.notes,el.value);return}if(el.id!=='answer'||!s||s.result)return;s.draft=el.value;save();const b=document.querySelector('[data-game=check]');if(b)b.disabled=!el.value.trim()}
export function gameAction(el){
 if(!s||s.finished)return;if(s.deadline&&Date.now()>=s.deadline){tick();return}const a=el.dataset.game,i=Number(el.dataset.i),t=task();
 if(a==='defer'){s.newPrize=null;s.extraPrizes=[];save();draw();return}
 if(a==='next'&&s.result){stopSpeech();s.newPrize=null;if(s.id==='meister'&&s.result!=='correct'){finish('Meisterrunde beendet');return}s.index++;if(s.index>=s.tasks.length){finish();return}if(s.id==='stufen'&&s.index%3===0)s.deadline=Date.now()+[60,45,30][s.index/3]*1000;prepare();save();draw();return}
 if(a==='hear'||a==='slow'){if(!speak(t.audio,a==='slow'))openModal('Sprachausgabe', '<p>'+esc(t.audio)+'</p>');return}
 if(a==='equivalent'&&s.result==='wrong'&&t.type==='translation'){s.result='correct';s.wrong--;addPoint();if(t.lesson)put('miss.'+taskId(t),null);save();draw();return}
 if(s.result)return;
 if(a==='choose'){s.draft=s.options[i];save();draw();document.querySelector('[data-game="choose"][data-i="'+i+'"]')?.focus({preventScroll:true});return}
 if(a==='tile'||a==='untile'){if(a==='tile'&&!s.tilePick.includes(i))s.tilePick.push(i);if(a==='untile')s.tilePick=s.tilePick.filter(x=>x!==i);s.draft=s.tilePick.map(j=>s.tiles[j]).join(' ');save();draw();return}
 if(a==='mic'){const run=s.run,index=s.index;listen(value=>{if(s.run!==run||s.index!==index||s.result)return;const e=document.getElementById('answer');if(e){e.value=value;gameInput(e)}},msg=>{const e=document.getElementById('mic-status');if(e)e.textContent=msg});return}
 if(a==='pair'){if(s.matched.includes(i))return;if(el.dataset.col==='0'){pairLeft=i;if(t.type==='audioMatch')speak(t.pairs[i][0]);draw();return}
 if(pairLeft===null){document.getElementById('pair-status').textContent='Wähle zuerst einen Ausdruck links.';return}
 if(pairLeft!==i){if(t.lesson)put('miss.'+taskId(t),{lesson:t.lesson,index:t.index});s.wrong++;pairLeft=null;save();draw();document.getElementById('pair-status').textContent='Dieses Paar passt noch nicht. Versuche es noch einmal.';return}
 s.matched.push(i);pairLeft=null;addPoint('.pair'+i);if(s.matched.length===t.pairs.length){grade('correct')}else{save();draw()}return}
 if(a==='check'&&s.draft.trim())grade(accepts(s.draft,t.answers)?'correct':'wrong');if(a==='skip')grade('skipped');
}
