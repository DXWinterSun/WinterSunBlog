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
// These references, thumbnails and filters belong to the current unlock only.
// History marks a reader view without recording an entry id, title, date or query.
let matches = [], cursor = -1, listY = 0, lastCard = null;
const closedMeta = $("book-meta").textContent;
const parasOf = e => Array.isArray(e.paragraphs) ? e.paragraphs.filter(p => typeof p === "string") : [];
const validPhotos = e => Array.isArray(e.photos) ? e.photos.filter(p => p &&
  ["image/jpeg","image/png","image/webp","image/gif"].includes(p.mime) &&
  typeof p.data === "string" && /^[A-Za-z0-9+/]+={0,2}$/.test(p.data)) : [];
const photoURL = p => "data:" + p.mime + ";base64," + p.data;
const monthOf = e => /^\d{4}-\d{2}/.test(e.date) ? e.date.slice(0,7) : "";
const sourceLine = s => /^根据.{0,42}(?:聊天|对话)(?:内容|记录)?整理[。.]?$/.test(s.trim());
function weekday(date) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) return "";
  const d = new Date(date + "T12:00:00");
  return isNaN(d) ? "" : "星期" + "日一二三四五六"[d.getDay()];
}
function indexBook() {
  const months = [...new Set(data.map(monthOf).filter(Boolean))];
  for (const m of months) $("month").add(new Option(m.replace("-", " 年 ") + " 月",m));
  $("month").hidden = months.length < 2;
  const years = months.map(m => m.slice(0,4));
  const range = [...new Set([years[years.length-1], years[0]])].filter(Boolean).join("—");
  $("book-meta").textContent = [data.length + " 篇", range].filter(Boolean).join(" · ");
  document.body.classList.add("diary-open");
  show(data);
}
function vignette(e, position) {
  const art = $("vignettes").content;
  const subjects = [
    ["night", /月球|月亮|行星|宇宙|星空|航天|太阳|土卫|星球/i],
    ["music", /专辑|音乐|旋律|唱片|歌|演唱会|CD|Goo Goo|The Fray/i],
    ["letter", /信封|写信|邮件|心愿|喜欢|圣诞|生日/],
    ["story", /故事|读书|阅读|小说|童年|小虎队|书店/],
    ["shelf", /蓝光|电影|影碟|卡牌|收藏|DVD/i],
    ["phone", /手机|电话|短信|通话|语音/]
  ];
  const subject = subjects.find(([,re]) => re.test(e.title));
  const key = subject ? subject[0] : ["winter","story","letter","phone","shelf","music"][position % 6];
  const drawing = art.querySelector('[data-art="' + key + '"]').cloneNode(true);
  drawing.setAttribute("aria-hidden","true");
  const sky = drawing.querySelector("#kept-sky");
  if (sky) {
    sky.id = "diary-sky-" + position;
    drawing.querySelector('[fill="url(#kept-sky)"]').setAttribute("fill", "url(#" + sky.id + ")");
  }
  return drawing;
}
function action(label, cls, fn) {
  const btn = element("button",label,cls);
  btn.type = "button";
  btn.addEventListener("click",fn);
  return btn;
}
function show(entries) {
  const dest = $("entries");
  dest.replaceChildren();
  const needle = $("search").value.toLocaleLowerCase().trim();
  matches = [];
  entries.forEach((e, position) => {
    if ($("month").value && monthOf(e) !== $("month").value) return;
    const paras = parasOf(e);
    if (needle && ![e.date, e.title, ...paras].join(" ").toLocaleLowerCase().includes(needle)) return;
    const index = matches.push(e)-1;
    const card = action(undefined,"c-post",() => {
      lastCard = card;
      listY = window.scrollY;
      try { history.pushState({diaryLeaf:true},""); } catch {}
      openPage(index);
    });
    const media = element("span",undefined,"c-post__image-wrap");
    const photos = validPhotos(e);
    if (photos.length) {
      const img = element("img");
      img.alt = ""; img.loading = "lazy"; img.src = photoURL(photos[0]);
      media.append(img);
      media.append(element("span",photos.length + " 张","photo-count"));
    } else media.append(vignette(e,position));
    const text = element("span",undefined,"c-post__body");
    const date = element("time",e.date.replaceAll("-","."),"c-post__meta");
    const summary = paras.find(p => p.trim() && !sourceLine(p));
    text.append(element("span",weekday(e.date),"c-post__eyebrow"), element("span",e.title,"c-post__title"));
    if (summary) text.append(element("span",summary,"c-post__summary"));
    text.append(date);
    card.append(media,text);
    dest.append(card);
  });
  $("entrycount").textContent = matches.length + " 篇";
  if (!matches.length) dest.append(element("p",entries.length ? "没有找到相符的片段。" : "日记本刚刚打开，还没有新的日子。","empty"));
}
function openPage(index) {
  if (!opened || !matches[index]) return;
  cursor = index;
  const e = matches[index], leaf = $("leaf");
  $("catalogue").hidden = $("front").hidden = true;
  $("return").hidden = leaf.hidden = false;
  const article = element("article",undefined,"diary-paper");
  const time = element("time",[e.date.replaceAll("-","."), weekday(e.date)].filter(Boolean).join("　"));
  const title = element("h1",e.title);
  title.tabIndex = -1;
  article.append(time, title);
  parasOf(e).forEach((p,i) => article.append(element("p",p,i === 0 && sourceLine(p) ? "diary-credit" : "diary-body")));
  for (const p of validPhotos(e)) {
    const fig = element("figure",undefined,"journal-photo"), img = element("img");
    img.src = photoURL(p); img.alt = String(p.alt || "日记照片"); img.loading = "lazy";
    const enlarge = action(undefined,"photo-open",() => {
      const big = element("img");
      big.alt = img.alt; big.src = img.src;
      const close = action("×","close-photo",() => $("photo-view").close());
      close.setAttribute("aria-label","收好照片");
      $("photo-view").replaceChildren(close,big);
      $("photo-view").showModal();
    });
    enlarge.append(img); fig.append(enlarge);
    if (p.alt) fig.append(element("figcaption",String(p.alt)));
    article.append(fig);
  }
  const links = element("p",undefined,"journal-links");
  for (const link of (Array.isArray(e.links) ? e.links : [])) {
    try {
      const u = new URL(link.url);
      if (u.protocol !== "https:") continue;
      const a = element("a",String(link.label || "来源"));
      a.href = u.href; a.rel = "noopener noreferrer"; a.target = "_blank"; links.append(a);
    } catch {}
  }
  if (links.childNodes.length) article.append(links);
  const nav = element("nav",undefined,"leaf-nav");
  nav.setAttribute("aria-label","翻页");
  const prev = action("‹ 上一篇","",() => openPage(index-1));
  const next = action("下一篇 ›","",() => openPage(index+1));
  prev.disabled = !index; next.disabled = index === matches.length-1;
  if (!prev.disabled) prev.title = matches[index-1].title;
  if (!next.disabled) next.title = matches[index+1].title;
  nav.append(prev,action("目录 · " + (index+1) + " / " + matches.length,"",backToIndex),next);
  leaf.replaceChildren(article,nav);
  title.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function catalogue() {
  $("leaf").replaceChildren();
  $("return").hidden = $("leaf").hidden = true;
  $("front").hidden = $("catalogue").hidden = false;
  cursor = -1;
  if (lastCard) {
    lastCard.focus({preventScroll:true});
    window.scrollTo(0,listY);
    lastCard = null;
  }
}
function backToIndex() {
  if (history.state?.diaryLeaf) history.back();
  else catalogue();
}
$("return").addEventListener("click",backToIndex);
$("month").addEventListener("change",() => show(data));
$("photo-view").addEventListener("close",() => $("photo-view").replaceChildren());
$("photo-view").addEventListener("click",ev => { if (ev.target === $("photo-view")) $("photo-view").close(); });
window.addEventListener("popstate",() => {
  if (!opened) return;
  if ($("photo-view").open) $("photo-view").close();
  if (cursor !== -1) catalogue();
});
document.addEventListener("keydown",ev => {
  if (cursor === -1 || ev.defaultPrevented || ev.altKey || ev.metaKey || ev.ctrlKey ||
      $("photo-view").open || $("js-palette-overlay")?.getAttribute("aria-hidden") === "false") return;
  if (ev.key === "Escape") backToIndex();
  if (ev.key === "ArrowLeft") openPage(cursor-1);
  if (ev.key === "ArrowRight") openPage(cursor+1);
}, true);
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
  data=results.filter(e=>e && typeof e.title==="string" && typeof e.date==="string").sort((a,b)=>String(b.date).localeCompare(String(a.date)));opened=true;$("search").value="";indexBook();mode("reading");$("unlockstatus").textContent="";
 }catch{$("unlockstatus").textContent="已开锁，但有日记暂时读取失败。请刷新重试，不会覆盖任何内容。";}
 finally{btn.disabled=false;}
});
$("search").addEventListener("input",()=>show(data));
function lock() {
  generation++;
  opened = false;
  try { if (history.state?.diaryLeaf) history.replaceState(null,""); } catch {}
  data = []; matches = []; lastCard = null; listY = 0;
  if ($("photo-view").open) $("photo-view").close();
  $("photo-view").replaceChildren();
  catalogue();
  $("entries").replaceChildren();
  $("month").options.length = 1;
  $("month").value = "";
  $("entrycount").textContent = $("search").value = $("password").value = "";
  $("book-meta").textContent = closedMeta;
  document.body.classList.remove("diary-open");
  mode("unlock");
  window.scrollTo(0,0);
}
$("lock").addEventListener("click",lock);
window.addEventListener("pagehide",() => {
  if (opened) lock();
  else { generation++; $("password").value = ""; $("unlockstatus").textContent = ""; }
});
start();
