import {esc,fmt,points,get,put,go} from './core.js';
import {icon} from './icons.js';
const cache=new Map();
let current=null,request=0;
async function readWork(id){
 const r=await fetch('reading/'+id+'.txt');if(!r.ok)throw Error('Text nicht verfügbar');return r.text();
}
function paginate(text){
 const source=text.replace(/\r\n/g,'\n').trim();const pages=[];let start=0;
 while(start<source.length){
  let end=Math.min(source.length,start+5200);
  if(end<source.length){const paragraph=source.lastIndexOf('\n\n',end),line=source.lastIndexOf('\n',end);if(paragraph>start+3000)end=paragraph+2;else if(line>start+3000)end=line+1;else {const space=source.lastIndexOf(' ',end);if(space>start+3000)end=space+1}}
  pages.push(source.slice(start,end).trim());start=end;
 }return pages
}
export function cancelReader(){request++;current=null}
function drawPage(){
 const {work,id,pages}=current,number=Math.max(0,Math.min(pages.length-1,Number(get('page.'+id,0))||0));
 const foot='<div class="reader-tools"><button class="btn secondary" data-reader="prev" '+(number?'':'disabled')+'>Zurück</button><label>Abschnitt <select aria-label="Abschnitt wählen" id="reader-page">'+pages.map((_,i)=>'<option value="'+i+'" '+(i===number?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select> von '+fmt(pages.length)+'</label><button class="btn secondary" data-reader="next" '+(number<pages.length-1?'':'disabled')+'>Weiter</button></div>';
 document.getElementById('main').innerHTML='<article class="reader"><p class="spaced"><a class="textlink" href="#sammlung">Zur Sammlung</a></p><div class="pagehead"><h1>'+esc(work.title)+'</h1></div><div class="kicker">'+esc(work.creator)+' · '+esc(work.year)+'</div><p class="micro spaced">'+esc(work.readingEdition||'Deutscher Volltext')+'</p><details><summary class="micro">Ausgabe &amp; Textnachweis</summary><p class="micro">'+esc(work.readingCredit)+' '+esc(work.readingRights)+' <a target="_blank" rel="noopener" href="'+esc(work.readingSource)+'">Textquelle</a>'+(work.readingLicense?' · <a target="_blank" rel="noopener" href="'+esc(work.readingLicense)+'">Lizenz</a>':'')+'</p></details>'+foot+'<div class="reading-text">'+esc(pages[number])+'</div><div class="inline"><button class="btn secondary" data-reader="prev" '+(number?'':'disabled')+'>Zurück</button><button class="btn" data-reader="next" '+(number<pages.length-1?'':'disabled')+'>Weiterlesen</button><a class="textlink" href="#sammlung">Zur Sammlung</a></div></article>';document.title=work.title+' · Sprachblatt'
}
export async function showReader(id,rewards){
 const work=rewards[id];if(!Number.isInteger(id)||!work?.readingEdition||points()<(id+1)*100){go('sammlung');return}
 const ticket=++request;const main=document.getElementById('main');main.innerHTML='<p class="empty">Der Text wird geöffnet …</p>';
 try{if(!cache.has(id))cache.set(id,readWork(id).then(paginate));const pages=await cache.get(id);if(ticket!==request)return;current={id,pages,work};drawPage()}catch{cache.delete(id);if(ticket===request)main.innerHTML='<p class="context">Der Text konnte nicht geöffnet werden.</p><a href="#sammlung" class="textlink">Zur Sammlung</a>'}
}
export function readerPage(action,value){if(!current)return;const n=get('page.'+current.id,0),next=action==='jump'?Number(value):n+(action==='next'?1:-1);put('page.'+current.id,Math.max(0,Math.min(next,current.pages.length-1)));drawPage();window.scrollTo(0,0)}

