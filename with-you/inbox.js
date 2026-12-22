/* Optional sealed mail. All decryption happens after unlocking the existing notebook. */
(function () {
  "use strict";
  const utf = new TextEncoder(), read = new TextDecoder("utf-8", {fatal:true});
  function check(ok) { if (!ok) throw new Error("Mailbox validation failed"); }
  function binary(s) {
    check(typeof s === "string" && s.length < 100000);
    return Uint8Array.from(atob(s), c => c.charCodeAt(0));
  }
  function hex(b) {
    return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2,"0")).join("");
  }
  const digest = b => crypto.subtle.digest("SHA-256", b).then(hex);
  const eventKey = m => JSON.stringify([m.source_chat, m.source_seq]);
  function same(a,b) {
    return a.from===b.from && (a.text||"")===(b.text||"") &&
      ((a.img||{}).desc||"")===((b.img||{}).desc||"");
  }
  async function unpack(k, kid, item) {
    check(/^[a-f0-9]{32}$/.test(item.id));
    const aad = utf.encode("with-you:1:"+kid+":"+item.id);
    const a = await crypto.subtle.unwrapKey("raw",binary(item.ek),k,{name:"RSA-OAEP"},
                     {name:"AES-GCM",length:256},false,["decrypt"]);
    const bytes = await crypto.subtle.decrypt({name:"AES-GCM",iv:binary(item.iv),additionalData:aad},a,binary(item.ct));
    return JSON.parse(read.decode(bytes));
  }
  function toMessage(r,src) {
    check(Number.isSafeInteger(r.seq) && r.seq>0 && (r.from==="her" || r.from==="him"));
    check(typeof r.t==="string" && Number.isFinite(Date.parse(r.t)));
    check(typeof r.text==="string" && r.text.length<=16000 && typeof r.image==="string" && r.image.length<=300);
    check(r.text.trim() || r.image.trim());
    const m={source_chat:src,source_seq:r.seq,from:r.from,t:r.t};
    if (r.text) m.text=r.text;
    if (r.image) m.img={desc:r.image};
    if (r.time_source==="backup" || r.time_source==="captured_at") m.time_source=r.time_source;
    return m;
  }
  // A catch-up batch may arrive days after the conversation. Keep its
  // undated replies with the last dated message in that same source.
  function chronological(rows) {
    const groups=new Map(), rank=new Map();
    for(const m of rows) {
      if(!m.source_chat || !Number.isSafeInteger(m.source_seq)) continue;
      if(!groups.has(m.source_chat)) groups.set(m.source_chat,[]);
      groups.get(m.source_chat).push(m);
    }
    for(const group of groups.values()) {
      let anchor=null;
      for(const m of group.sort((a,b)=>a.source_seq-b.source_seq)) {
        if(m.time_source!=="captured_at") anchor=Date.parse(m.t);
        else if(anchor!==null) rank.set(m,anchor);
      }
    }
    const time=m=>rank.has(m)?rank.get(m):Date.parse(m.t);
    const groupKey=m=>m.time_source==="backup" ? "" : (m.source_chat || " ");
    return rows.sort((a,b)=>time(a)-time(b) ||
      groupKey(a).localeCompare(groupKey(b)) ||
      (a.source_chat && a.source_chat===b.source_chat ? a.source_seq-b.source_seq : 0));
  }
  function merge(original, extra) {
    const seen=new Map(), rows=original.slice();
    for(const m of original) if(m.source_chat && m.source_seq) seen.set(eventKey(m),m);
    const previousBackup=original.filter(m=>m.time_source==="backup" && m.original_day==="2026-12-21");
    for (const m of extra) {
      const id=eventKey(m);
      const prior=seen.get(id) || (m.source_chat==="backup-20261221" && previousBackup[m.source_seq-1]);
      if(prior) { check(same(prior,m)); continue; }
      seen.set(id,m); rows.push(m);
    }
    return chronological(rows);
  }
  async function load(key, old, get, unseal) {
    const cfg=await get("postbox.json");
    if(!cfg) return {index:old, label:"", extra:new Map()};
    check(cfg.v===1 && await digest(binary(cfg.spki))===cfg.kid);
    const wrapped=await unseal(key,cfg.wrapped);
    check(wrapped.kid===cfg.kid);
    const priv=await crypto.subtle.importKey("pkcs8",binary(wrapped.pkcs8),
                  {name:"RSA-OAEP",hash:"SHA-256"},false,["unwrapKey"]);
    check((await unpack(priv,cfg.kid,cfg.test)).ok===cfg.kid);
    const last=await get("post-log.json");
    if(!last) return {index:old,label:"收件箱已启用 · 暂无新投递",extra:new Map()};
    check(Number.isSafeInteger(last.past) && last.past>=0 && last.past<10000);
    const threads=old.threads.map(t=>Object.assign({},t));
    const index=Object.assign({},old,{threads});
    const extra=new Map(), seen=new Set(), owners=new Map(), knownRows=new Map();
    const byRole=new Map(threads.map(t=>[t.key,t]));
    for(let i=0;i<=last.past;i++) {
      const page=i===last.past ? last : await get("post-page-"+i+".json");
      check(page && page.v===1 && page.kid===cfg.kid && page.past===i && Array.isArray(page.items));
      for(const item of page.items) {
        const data=await unpack(priv,cfg.kid,item);
        if(seen.has(item.id)) continue;
        seen.add(item.id);
        const who=data.contact, src=data.source;
        check(data.v===1 && typeof who==="string" && /^[a-z0-9-]{1,120}$/.test(who));
        check(typeof src==="string" && (src==="role:"+who || src==="backup-20261221" ||
               /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(src)));
        check(!owners.has(src) || owners.get(src)===who); owners.set(src,who);
        check(Array.isArray(data.rows) && data.rows.length && data.rows.length<=150);
        let t=byRole.get(who);
        if(!t) {
          check([data.who,data.story,data.film].every(s=>typeof s==="string" && s.length<=160));
          t={id:"mail-"+(await digest(utf.encode(item.id))).slice(0,24),key:who,who:data.who,
             story:data.story,film:data.film,mailOnly:true};
          threads.push(t); byRole.set(who,t);
        }
        if(!extra.has(who)) extra.set(who,[]);
        for(const r of data.rows) {
          const m=toMessage(r,src), id=eventKey(m);
          if(knownRows.has(id)) {check(same(knownRows.get(id),m)); continue;}
          knownRows.set(id,m);
          extra.get(who).push(m);
          if(!index.updated || Date.parse(m.t)>Date.parse(index.updated)) index.updated=m.t;
        }
      }
    }
    for (const [who,rows] of extra) {
      const t=byRole.get(who);
      chronological(rows);
      const m=rows[rows.length-1];
      if(!t.last_at || Date.parse(m.t)>=Date.parse(t.last_at)) {
        t.last_at=m.t; t.last_from=m.from; t.last_text=m.text||"［图片］";
        t.last_time_source=m.time_source;
      }
    }
    return {index,extra,label:"收件箱已同步"};
  }
  window.WinterLetters=Object.freeze({load,merge});
})();
