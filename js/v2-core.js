(function(){
'use strict';
const e = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2);
const b64 = bytes => { let s=''; for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s); };
const un64 = s => Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const enc = new TextEncoder(), dec = new TextDecoder();
async function key(pass,salt){const k=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function seal(k,value){const iv=crypto.getRandomValues(new Uint8Array(12));return {iv:b64(iv),data:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(JSON.stringify(value))))) };}
async function open(k,box){return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(box.iv)},k,un64(box.data))));}
const scope=()=>VaultStorage._getPrefix();
const readJSON=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(scope()+k))??fallback;}catch{return fallback;}};
const writeJSON=(k,v)=>localStorage.setItem(scope()+k,JSON.stringify(v));
function native(){return window.Capacitor?.isNativePlatform?.()||window.Capacitor?.isNative;}
let bridge;function plugin(){return native()?(bridge||=(window.Capacitor?.registerPlugin?.('VaultBridge'))):null;}
let externalCount=0;
async function external(action){externalCount++;try{return await action();}finally{externalCount--;}}
async function download(filename,type,dataUrl){
 const bridge=plugin();
 if(bridge){const base64=dataUrl.split(',')[1];const r=await external(()=>bridge.saveFile({name:filename,mime:type,base64}));if(r?.cancelled)return false;return true;}
 const a=document.createElement('a');a.href=dataUrl;a.download=filename;document.body.append(a);a.click();a.remove();return true;
}
function fileData(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(file);});}
function pin(vault,id){const item=VaultStorage.get(vault).find(x=>x.id===id);if(!item)return;VaultStorage.update(vault,id,{pinned:!item.pinned});App.renderCurrentView();}
function totals(items){const out=Object.create(null);for(const i of items){const curr=String(i.currency||'₹');const val=Number(String(i.price??'').replace(/,/g,''));if(!Number.isFinite(val)||val<0||i.price==null||i.price==='')continue;const t=out[curr]||=( {wishlist:0,bought:0});t[i.bought?'bought':'wishlist']+=Math.round(val*100);}return out;}
function rich(s){return String(s??"").replace(/<[^>]*>|[<>]/g,t=>{const m=t.match(/^<(\/)?(b|strong|i|em|u|s|strike|div|p|br|ul|ol|li|blockquote|span)(?:\s[^>]*)?\s*\/?>$/i);return m?"<"+(m[1]||"")+m[2].toLowerCase()+">":e(t);});}
function formatBytes(n){n=Math.max(0,Number(n)||0);if(n<1024)return Math.round(n)+" B";const units=["B","KB","MB","GB","TB"];const i=Math.min(4,Math.floor(Math.log(n)/Math.log(1024)));return (n/1024**i).toLocaleString("en-US",{maximumFractionDigits:1})+" "+units[i];}
window.DV={formatBytes,e,rich,id,b64,un64,key,seal,open,scope,readJSON,writeJSON,download,fileData,plugin,pin,totals,external,get externalActive(){return externalCount>0;}};
})();
