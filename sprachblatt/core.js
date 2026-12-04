export const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export const fmt=n=>Number(n).toLocaleString('de-DE');
export function shuffle(items){const list=items.slice();for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
export function normalize(s){return String(s).normalize('NFC').toLocaleLowerCase('de').replace(/ß/g,'ss').replace(/[.,!?;:„“”"»«…]/g,'').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()}
export const accepts=(answer,accepted)=>accepted.some(item=>normalize(item)===normalize(answer));
const pref='sprachblatt.v1.';
const ram=new Map();
let persistent=true;
try{localStorage.setItem(pref+'test','1');localStorage.removeItem(pref+'test')}catch{persistent=false}
export const durable=()=>persistent;
const raw=key=>persistent?localStorage.getItem(pref+key):ram.get(key);
export function get(key,fallback=null){try{return JSON.parse(raw(key))??fallback}catch{return fallback}}
export function put(key,value){const v=JSON.stringify(value);if(persistent){try{localStorage.setItem(pref+key,v);return}catch{for(const k of Object.keys(localStorage))if(k.startsWith(pref))ram.set(k.slice(pref.length),localStorage.getItem(k));persistent=false}}ram.set(key,v)}
export function keys(){return persistent?Object.keys(localStorage).filter(k=>k.startsWith(pref)).map(k=>k.slice(pref.length)):[...ram.keys()]}
export const points=()=>keys().filter(k=>k.startsWith('p.')).length;
export function award(id){if(get('p.'+id))return false;put('p.'+id,true);return true}
export const savedWords=()=>keys().filter(k=>k.startsWith('word.')).map(k=>get(k)).filter(Boolean);
export const mistakes=()=>keys().filter(k=>k.startsWith('miss.')).map(k=>get(k)).filter(Boolean);
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export function backup(){return {app:'Sprachblatt',version:1,records:Object.fromEntries(keys().map(k=>[k,get(k)]))}}
export function restore(data){if(data?.app!=='Sprachblatt'||data.version!==1||!data.records||typeof data.records!=='object'||Array.isArray(data.records))throw Error('Das ist keine Sprachblatt-Sicherung.');
 for(const [k,v] of Object.entries(data.records)){if(k.startsWith('p.')&&k.length<220&&v===true)put(k,true);else if(k.startsWith('word.')&&typeof v?.word==='string'&&typeof v?.meaning==='string')put(k,v);else if(k.startsWith('done.')&&v===true)put(k,true);else if(k.startsWith('text.')&&typeof v==='string')put(k,v);else if(k==='vocab'&&v&&typeof v==='object'){const merged=get('vocab',{});for(const [unit,entry] of Object.entries(v))if(/^\d+$/.test(unit)&&Number.isFinite(entry?.next)&&Number.isInteger(entry?.level)&&entry.level>=0&&entry.level<=5&&(!merged[unit]||entry.next>merged[unit].next))merged[unit]=entry;put('vocab',merged)}else if(k.startsWith('miss.')&&typeof v?.lesson==='string'&&Number.isInteger(v?.index))put(k,v)}}
export function download(name,content,type='application/json'){const a=document.createElement('a');const u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
export function announce(s){document.getElementById('announce').textContent=s}
export function openModal(title,body){const d=document.getElementById('modal');document.getElementById('dialog-inner').innerHTML='<div class="modal-head"><h2 id="dialog-title">'+esc(title)+'</h2><button class="round" data-act="close" aria-label="Schließen">✕</button></div>'+body;d.setAttribute('aria-labelledby','dialog-title');if(!d.open)d.showModal()}
export function go(hash){if(location.hash==='#'+hash)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=hash}
export const numWords=n=>n===1?'Punkt':'Punkte';
export function readData(file){return fetch(file).then(r=>{if(!r.ok)throw Error('Inhalt konnte nicht geladen werden.');return r.json()})}
