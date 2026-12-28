"use strict";
const $ = id => document.getElementById(id);
const enc = new TextEncoder(), dec = new TextDecoder();
const bytes = n => crypto.getRandomValues(new Uint8Array(n));
const b64 = arr => { const u = new Uint8Array(arr); let s=""; for(let i=0;i<u.length;i+=8192) s+=String.fromCharCode(...u.subarray(i,i+8192)); return btoa(s); };
const un64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
async function passwordKey(pw,salt,iter){
  const m=await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},m,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function makeVault(pw){
  const pair=await crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["encrypt","decrypt"]);
  const pub=await crypto.subtle.exportKey("spki",pair.publicKey), priv=await crypto.subtle.exportKey("pkcs8",pair.privateKey);
  const salt=bytes(16), iv=bytes(12), iterations=600000;
  const wrap=await passwordKey(pw,salt,iterations);
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},wrap,priv);
  const fingerprint=b64(await crypto.subtle.digest("SHA-256",pub));
  return {version:1,algorithm:"RSA-OAEP-3072-SHA256+AES-256-GCM",kdf:"PBKDF2-SHA256",iterations,salt:b64(salt),private_iv:b64(iv),private_ciphertext:b64(ct),public_key_spki:b64(pub),fingerprint};
}
function validateVault(v){
 if(!v||v.version!==1||v.algorithm!=="RSA-OAEP-3072-SHA256+AES-256-GCM"||v.kdf!=="PBKDF2-SHA256"||v.iterations!==600000)throw Error("Unsupported format");
 if(un64(v.salt).length!==16||un64(v.private_iv).length!==12||un64(v.private_ciphertext).length<1000)throw Error("Invalid vault");
}
async function openVault(v,pw){
 validateVault(v);
 const key=await passwordKey(pw,un64(v.salt),v.iterations);
 const priv=await crypto.subtle.decrypt({name:"AES-GCM",iv:un64(v.private_iv)},key,un64(v.private_ciphertext));
 return crypto.subtle.importKey("pkcs8",priv,{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"]);
}
async function decryptEntry(v,k,e){
 if(!e||e.version!==1||e.fingerprint!==v.fingerprint||un64(e.iv).length!==12)throw Error("Wrong entry");
 const raw=await crypto.subtle.decrypt({name:"RSA-OAEP"},k,un64(e.wrapped_key));
 const aes=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["decrypt"]);
 const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:un64(e.iv)},aes,un64(e.ciphertext));
 const data=JSON.parse(dec.decode(pt));
 if(!data||!Array.isArray(data.entries))throw Error("Invalid diary");
 return data.entries;
}
// All private text stays in DOM text nodes. Only local decrypted raster photo bytes are rendered.
function element(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
let vault=null, data=[], chosen=null, generation=0, opened=false;
function mode(name){for(const id of ["loading","setup","unlock","reading"])$(id).hidden=id!==name;$("lock").hidden=name!=="reading";}
async function jsonFile(path,optional=false){
 const r=await fetch(path,{cache:"no-store",credentials:"omit"});if(r.status===404&&optional)return null;if(!r.ok)throw Error("Read failed");return r.json();
}
function show(entries){
 const dest=$("entries");dest.replaceChildren();
 const needle=$("search").value.toLocaleLowerCase().trim();
 let n=0;
 for(const e of entries){
  if(!e||typeof e.title!=="string"||typeof e.date!=="string")continue;
  const paras=Array.isArray(e.paragraphs)?e.paragraphs.filter(p=>typeof p==="string"):[];
  if(needle&&!([e.date,e.title,...paras].join(" ").toLocaleLowerCase().includes(needle)))continue;
  n++;
  const card=element("article",undefined,"entry"), time=element("time",e.date);card.append(time,element("h2",e.title));
  for(const p of paras)card.append(element("p",p,"body"));
  for(const p of (e.photos||[])){
   if(!p||!["image/jpeg","image/png","image/webp","image/gif"].includes(p.mime)||typeof p.data!=="string"||!(/^[A-Za-z0-9+/]+={0,2}$/).test(p.data))continue;
   const fig=element("figure",undefined,"journal-photo"), img=element("img");img.src="data:"+p.mime+";base64,"+p.data;img.alt=String(p.alt||"日记照片");img.loading="lazy";fig.append(img);
   if(p.alt)fig.append(element("figcaption",String(p.alt)));card.append(fig);
  }
  const links=element("p",undefined,"journal-links");
  for(const link of (e.links||[])){try{const u=new URL(link.url);if(u.protocol!=="https:")continue;const a=element("a",String(link.label||"来源"));a.href=u.href;a.rel="noopener noreferrer";a.target="_blank";links.append(a);}catch{}}
  if(links.childNodes.length)card.append(links);dest.append(card);
 }
 $("entrycount").textContent=n+" 篇";
 if(!n)dest.append(element("p",needle?"没有找到相符的片段。":"日记本刚刚打开，还没有新的日子。","empty"));
}
async function start(){
 if(!crypto.subtle){$("loadingtext").textContent="需要使用支持安全加密的现代浏览器。";return;}
 try{vault=await jsonFile("vault.json",true);if(!vault){mode("setup");return;}validateVault(vault);mode("unlock");}
 catch{$("loadingtext").textContent="暂时无法读取加密设置，请稍后刷新；不需要重新初始化。";}
}
$("setupform").addEventListener("submit",async ev=>{
 ev.preventDefault();let pw=$("newpw").value;
 if(pw!==$("confirm").value){$("setupstatus").textContent="两次密码不一样，请重新核对。";return;}
 if(!pw){$("setupstatus").textContent="请输入密码。";return;}
 const btn=ev.submitter;btn.disabled=true;$("setupstatus").textContent="正在生成钥匙……";
 try{chosen=await makeVault(pw);const test=await openVault(chosen,pw);if(!test)throw Error();$("newpw").value="";$("confirm").value="";$("setupform").hidden=true;$("setupstatus").textContent="生成成功。";$("finishedsetup").hidden=false;}
 catch{$("setupstatus").textContent="生成失败，请稍后重试。";}
 finally{pw="";btn.disabled=false;}
});
$("saveconfig").addEventListener("click",()=>{
 if(!chosen)return;
 const url=URL.createObjectURL(new Blob([JSON.stringify(chosen,null,2)+"\n"],{type:"application/json"}));
 const a=element("a");a.href=url;a.download="diary-vault.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
});
$("unlockform").addEventListener("submit",async ev=>{
 ev.preventDefault();const btn=ev.submitter, thisGen=++generation;
 let pw=$("password").value;$("password").value="";btn.disabled=true;$("unlockstatus").textContent="正在开锁……";
 let key;
 try{key=await openVault(vault,pw);}catch{$("unlockstatus").textContent="密码不对，或者加密设置损坏。请核对密码。";btn.disabled=false;return;}finally{pw="";}
 try{
  const manifest=await jsonFile("entries.json",true);const results=[];
  for(const f of (manifest?.files||[])){
   if(!/^entries\/[a-z0-9-]{1,100}\.json$/.test(f))throw Error("Bad manifest");
   const e=await jsonFile(f);
   if(Array.isArray(e.parts)){
    if(!e.parts.length||e.parts.length>1000)throw Error("Bad segments");
    const base=f.slice(0,-5), segments=[];
    for(let i=0;i<e.parts.length;i++){
     const part=e.parts[i], expected=base+"-p"+String(i).padStart(2,"0")+".json";
     if(part!==expected)throw Error("Bad segment path");
     const packet=await jsonFile(part);
     if(typeof packet.data!=="string"||!(/^[A-Za-z0-9+/]+={0,2}$/).test(packet.data))throw Error("Bad segment");
     segments.push(packet.data);
    }
    e.ciphertext=segments.join("");
   }
   results.push(...await decryptEntry(vault,key,e));
  }
  if(thisGen!==generation)return;
  data=results.sort((a,b)=>String(b.date).localeCompare(String(a.date)));opened=true;$("search").value="";show(data);mode("reading");$("unlockstatus").textContent="";
 }catch{$("unlockstatus").textContent="已开锁，但有日记暂时读取失败。请刷新重试，不会覆盖任何内容。";}
 finally{btn.disabled=false;}
});
$("search").addEventListener("input",()=>show(data));
function lock(){generation++;opened=false;data=[];$("entries").replaceChildren();$("search").value="";$("password").value="";mode("unlock");}
$("lock").addEventListener("click",lock);window.addEventListener("pagehide",()=>{if(opened)lock();});
start();
