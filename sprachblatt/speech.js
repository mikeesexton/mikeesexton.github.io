import {get,announce} from './core.js';

let utterance=null;
let pauseTimer;
let session=null;
let recordingURL='';
const element=id=>document.getElementById(id);
function stopVoice(){
 clearTimeout(pauseTimer);
 utterance=null;
 if('speechSynthesis' in window)speechSynthesis.cancel();
 document.querySelector('.portrait')?.classList.remove('talking');
}
export function stopSpeech(){
 stopVoice();
 const take=session;
 session=null;
 if(take){
  clearInterval(take.timer);
  if(take.recorder?.state==='recording')take.recorder.stop();
  take.stream?.getTracks().forEach(track=>track.stop());
  take.recognition?.abort();
 }
 if(recordingURL){URL.revokeObjectURL(recordingURL);recordingURL=''}
 if(element('mic-button')){
  button('Aufnehmen');message('');
  element('mic-clock').textContent='';
  element('mic-review').hidden=true;
  const player=element('mic-replay');
  player?.pause?.();player?.removeAttribute?.('src');
 }
}
// Short groups keep the replay paced even on voices that ignore rate.
function slowGroups(text){
 const words=text.trim().split(/\s+/);
 const groups=[];
 let group=[];
 for(const word of words){
  group.push(word);
  if(group.length===(words.length<=3?1:2)||/[,;:.!?–—][“”»«)]*$/.test(word)){
   groups.push(group.join(' '));
   group=[];
  }
 }
 if(group.length)groups.push(group.join(' '));
 return groups;
}
export function speak(text,slow=false,done=()=>{}){
 if(!('speechSynthesis' in window)){announce('Auf diesem Gerät ist keine Sprachausgabe verfügbar.');done();return false}
 if(session?.recorder?.state==='recording'){message('Beende zuerst die Aufnahme mit Stopp.');return true}
 stopVoice();
 element('mic-replay')?.pause();
 const voices=speechSynthesis.getVoices();
 const voice=voices.find(v=>v.lang.toLowerCase()==='de-de')||voices.find(v=>v.lang.toLowerCase().startsWith('de'));
 const preferred=Number(get('rate',.95))||.95;
 const phrases=slow?slowGroups(text):[text];
 function play(index){
  const u=new SpeechSynthesisUtterance(phrases[index].trim());
  u.lang='de-DE';
  if(voice)u.voice=voice;
  u.rate=slow?preferred*.5:preferred;
  u.onstart=()=>document.querySelector('.portrait')?.classList.add('talking');
  function finish(){
   utterance=null;
   document.querySelector('.portrait')?.classList.remove('talking');
   done();
  }
  u.onend=()=>{
   if(utterance!==u)return;
   if(index+1===phrases.length)finish();
   else pauseTimer=setTimeout(()=>play(index+1),450);
  };
  u.onerror=()=>{if(utterance===u)finish()};
  utterance=u;
  speechSynthesis.speak(u);
 }
 play(0);
 return true;
}
export function microphoneControls(scope){
 return '<div class="spaced"><button id="mic-button" class="btn secondary" data-'+scope+'="mic">Aufnehmen</button> <span id="mic-clock" class="micro"></span><p role="status" id="mic-status" class="micro"></p><div id="mic-review" hidden><label for="mic-replay">Meine Aufnahme anhören</label><br><audio id="mic-replay" controls></audio></div></div>';
}
function message(text){const node=element('mic-status');if(node)node.textContent=text}
function button(label,disabled=false){
 const node=element('mic-button');
 if(node){node.textContent=label;node.disabled=disabled}
}
function failure(error){
 switch(error.name){
  case 'NotAllowedError':case 'SecurityError':return 'Mikrofonzugriff gesperrt. Erlaube das Mikrofon in den Website-Einstellungen und gegebenenfalls in den Geräteeinstellungen. Versuche es dann erneut.';
  case 'NotFoundError':return 'Kein Mikrofon gefunden. Schließe ein Mikrofon an oder wähle ein Eingabegerät.';
  case 'NotReadableError':return 'Das Mikrofon ist belegt oder nicht lesbar. Prüfe das Eingabegerät und versuche es erneut.';
  default:return 'Die Aufnahme ist fehlgeschlagen. Prüfe das Mikrofon und versuche es erneut.';
 }
}
function transcribe(take,ontext){
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition)return;
 try{
  const recognition=new Recognition();
  take.recognition=recognition;
  recognition.lang='de-DE';
  recognition.continuous=true;
  recognition.onresult=event=>{
   if(session!==take)return;
   const text=Array.from(event.results).filter(result=>result.isFinal).map(result=>result[0].transcript.trim()).join(' ');
   if(text){take.hasText=true;ontext(text)}
  };
  recognition.onerror=()=>{};
  recognition.start();
 }catch{/* Recording and replay also work without transcription. */}
}
export async function listen(ontext){
 if(session?.recorder?.state==='recording'){
  button('Aufnahme wird beendet …',true);
  session.recorder.stop();
  return;
 }
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
  message('Dieser Browser unterstützt hier keine Tonaufnahme. Öffne die HTTPS-Seite in einem aktuellen Browser oder tippe deine Antwort.');
  return;
 }
 const previous=session;
 session=null;
 previous?.recognition?.abort();
 stopVoice();
 element('mic-replay')?.pause();
 const take={};
 session=take;
 button('Mikrofon wird geöffnet …',true);
 message('Erlaube den Mikrofonzugriff, wenn dein Browser danach fragt.');
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(session!==take){stream.getTracks().forEach(track=>track.stop());return}
  take.stream=stream;
  const recorder=new MediaRecorder(stream);
  take.recorder=recorder;
  const chunks=[];
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onerror=()=>{take.failed=true;if(recorder.state==='recording')recorder.stop()};
  recorder.onstop=()=>{
   clearInterval(take.timer);
   if(session===take)take.recognition?.stop();
   stream.getTracks().forEach(track=>track.stop());
   if(session!==take)return;
   element('mic-clock').textContent='';
   button('Erneut aufnehmen');
   if(!chunks.length||take.failed){message('Keine nutzbare Aufnahme. Prüfe dein Mikrofon und versuche es erneut.');return}
   if(recordingURL)URL.revokeObjectURL(recordingURL);
   recordingURL=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||chunks[0].type}));
   element('mic-replay').src=recordingURL;
   element('mic-review').hidden=false;
   message(take.hasText?'Aufnahme bereit. Prüfe die Abschrift.':'Aufnahme bereit. Falls keine Abschrift erscheint, kannst du die Antwort tippen.');
  };
  recorder.start();
  button('Stopp');
  message('Aufnahme läuft.');
  const start=Date.now();
  const clock=()=>{const seconds=Math.floor((Date.now()-start)/1000);element('mic-clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')};
  clock();take.timer=setInterval(clock,500);
  transcribe(take,ontext);
 }catch(error){
  take.stream?.getTracks().forEach(track=>track.stop());
  if(session!==take)return;
  session=null;
  button('Aufnehmen');
  message(failure(error));
 }
}
