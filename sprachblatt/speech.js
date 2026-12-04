import {get,announce} from './core.js';
let current=null,recognizer=null;
export function stopSpeech(){if('speechSynthesis' in window)speechSynthesis.cancel();current=null;if(recognizer){recognizer.onresult=null;recognizer.onerror=null;recognizer.onend=null;recognizer.abort();recognizer=null}document.querySelector('.portrait')?.classList.remove('talking')}
export function speak(text,slow=false,done=()=>{}){
 if(!('speechSynthesis' in window)){announce('Auf diesem Gerät ist keine Sprachausgabe verfügbar.');done();return false}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';const voices=speechSynthesis.getVoices();const v=voices.find(v=>v.lang.toLowerCase()==='de-de')||voices.find(v=>v.lang.toLowerCase().startsWith('de'));if(v)u.voice=v;u.rate=slow?.75:Number(get('rate',.95));u.onstart=()=>document.querySelector('.portrait')?.classList.add('talking');u.onend=u.onerror=()=>{document.querySelector('.portrait')?.classList.remove('talking');if(current===u)current=null;done()};current=u;speechSynthesis.speak(u);return true}
export const canRecognize=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
export function listen(ontext,status){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){status('Die Spracherkennung ist hier nicht verfügbar. Du kannst tippen.');return}
 stopSpeech();const r=new R();recognizer=r;r.lang='de-DE';r.interimResults=false;r.maxAlternatives=1;r.onstart=()=>status('Das Mikrofon hört zu …');r.onresult=e=>{const text=Array.from(e.results).map(x=>x[0].transcript).join(' ');ontext(text);status('Erkannt. Prüfe die Abschrift.')};r.onerror=e=>status(e.error==='not-allowed'?'Mikrofonzugriff abgelehnt. Du kannst die Antwort tippen.':'Keine Sprache erkannt. Versuche es erneut oder tippe die Antwort.');r.onend=()=>{if(recognizer===r)recognizer=null};try{r.start()}catch{status('Das Mikrofon ist gerade nicht verfügbar.')}}

