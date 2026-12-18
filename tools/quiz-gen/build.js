#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {TAKE,AXES}=require('./src/core.js');
const {editions}=require('./src/editions.js');
const read=p=>fs.readFileSync(path.join(__dirname,'src',p),'utf8').trim();
const chars=JSON.parse(read('characters.json'));
const calibration=fs.existsSync(path.join(__dirname,'src/calibration.json'))?JSON.parse(read('calibration.json')):{};
const seasonal=fs.existsSync(path.join(__dirname,'src/season-weights.json'))?JSON.parse(read('season-weights.json')):{};
const portraits=read('portraits.txt').split(/\r?\n/).map(line=>{let [id,traits,...words]=line.split(' ');return {id,traits,scene:words.join(' ')}});
const uniq=xs=>new Set(xs).size===xs.length;
const valid=(s,n)=>s.length===n&&uniq(s)&&/^[ksxbvhdgptcnfwmulr]+$/.test(s);
assert.equal(chars.length,portraits.length);assert(uniq(chars.map(c=>c.id)));assert(uniq(chars.map(c=>c.anchor)));
for(const c of chars){
 const p=portraits.find(x=>x.id===c.id);assert(p&&valid(p.traits,5)&&p.scene,c.id);Object.assign(c,p);c.weight=calibration[c.id]||1;c.seasonWeights=Object.fromEntries(editions.map(e=>[e.id,seasonal[e.id]?.[c.id]||c.weight]));
 for(const k of ['bg','accent','text','muted'])assert(/^#[a-f0-9]{6}$/i.test(c[k])&&c[k+'CN']&&c[k+'EN']);
 assert(AXES.every(k=>c.profile[k]>=0&&c.profile[k]<=10));assert(c.stories.every(([url])=>/^\/WinterSunBlog\/series\/[a-z0-9-]+\/$/.test(url)));
}
const bank=read('questions.txt').split(/\r?\n\s*\r?\n/).map((chunk,j)=>{
 let [head,...lines]=chunk.split(/\r?\n/);let id=head.slice(0,2);assert(+id===j+1&&head[2]===' '&&lines.length===5,head);
 return {id,block:Math.floor(j/10),title:head.slice(3),opts:lines.map(line=>{
  const [traits,d,...parts]=line.split(' ');assert(valid(traits,2)&&/^[A-F]{2}$/.test(d)&&uniq(d)&&parts.length,line);
  return {text:parts.join(' '),traits,axes:[...d].map(s=>s.charCodeAt(0)-65)};
 })};
});
assert(bank.length===30&&uniq(bank.map(q=>q.title)));assert(TAKE.every((n,b)=>n<=bank.filter(q=>q.block===b).length));

for(const section of read('specials.txt').split(/^@/m).filter(Boolean)){
 const [id,...rest]=section.trim().split(/\r?\n/);assert(editions.some(e=>e.id===id));
 const blocks=rest.join('\n').split(/\n\s*\n/);assert.equal(blocks.length,8);
 blocks.forEach((line,n)=>{
  const [title,...opts]=line.trim().split('\n');assert.equal(opts.length,5,title);
  bank.push({id:id+(n+1),edition:id,block:n<2?0:n<6?1:2,title,opts:opts.map(str=>{
    const [traits,d,...parts]=str.split(' ');assert(valid(traits,2)&&/^[A-F]{2}$/.test(d)&&uniq(d)&&parts.length,str);
    return {text:parts.join(' '),traits,axes:[...d].map(s=>s.charCodeAt(0)-65)};
  })});
 });
}
assert(uniq(bank.map(q=>q.id))&&uniq(bank.map(q=>q.title))&&bank.length===30+8*editions.length);
module.exports={chars,bank,editions};
if(require.main===module){
 const mode=process.argv[2]||'blog';assert(['blog','public'].includes(mode));
 for(const c of chars)assert(calibration[c.id]>0,'Recalibrate regular');
 for(const e of editions)for(const c of chars)assert(seasonal[e.id]?.[c.id]>0,'Recalibrate '+e.id);
 const safe=data=>JSON.stringify(data).replaceAll('<','\\u003c');
 const renderChars=chars.map(c=>{
  const row={...c};if(mode==='public'){delete row.stories;delete row.auLink;delete row.anchor}return row
 });
 const roster='[\n'+renderChars.map(row=>'{ '+Object.entries(row).map(([key,value])=>key+':'+safe(value)).join(', ')+' }').join(',\n')+'\n]';
 const data='const MODE='+safe(mode)+', BASE='+safe(mode==='public'?'':'/WinterSunBlog')+';\nconst CHARS='+roster+';\nconst BANK='+safe(bank)+';';
 const canonical=mode==='public'?'https://wandering-river-bd34.rz6zpmnzj4.workers.dev/':'https://dxwintersun.github.io/WinterSunBlog/sam/quiz/';
 const html=read('shell.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*CODE*/',()=>[data,read('core.js'),read('editions.js'),read('history.js'),read('app.js')].join('\n')).replace('<!--PRIVATE-->','<meta property="og:type" content="website"><meta property="og:title" content="你的 Sam · 不止一面 2.0"><meta property="og:description" content="二十个瞬间，五十六种心动。常规场与六档限时特别放映。"><meta property="og:url" content="'+canonical+'">');
 if(mode==='public')assert(!/WinterSunBlog|github\.io|dxwintersun|\/series\//i.test(html));
 assert(!/一起改题|批注|汇总修改|SCRIPT NOTES|chatgpt\.site|\.get\('review'\)/i.test(html));
 new Function(html.split('<script>')[1].split('</script>')[0]);
 const target=process.argv[3]||path.resolve(__dirname,mode==='public'?'../../public/index.html':'../../sam/quiz/index.html');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html+'\n');console.log(mode,chars.length,bank.length,Buffer.byteLength(html));
}
