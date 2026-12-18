'use strict';
const AXES=['guile','forbear','chaos','raw','romance','grace'];
const GROUPS=['日常','心动','余韵'], TAKE=[6,8,6];
const TOTAL=TAKE.reduce((x,y)=>x+y,0);
const DIMS=['狡黠','隐忍','疯狂','璞真','浪漫','优雅'];
const ABC='ABCDE';
function shuffled(a,random=Math.random){
 const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x;
}
function newGame(bank,random=Math.random,edition=""){
 const order=TAKE.flatMap((n,b)=>{
  const bonus=edition?bank.filter(q=>q.block===b&&q.edition===edition):[];
  const base=shuffled(bank.filter(q=>q.block===b&&!q.edition),random).slice(0,n-bonus.length);
  if(!bonus.length)return base.map(q=>q.id);
  const pool=shuffled(base.concat(bonus),random);
  if(b===0){const i=pool.findIndex(q=>q.edition);[pool[0],pool[i]]=[pool[i],pool[0]]}
  return pool.map(q=>q.id);
 });
 return {edition,order,rows:order.map(()=>shuffled([0,1,2,3,4],random)),answers:[],pos:0};
}
function validGame(g,bank){
 if(!g||!Array.isArray(g.order)||g.order.length!==TOTAL||new Set(g.order).size!==TOTAL||!Array.isArray(g.rows)||g.rows.length!==TOTAL||!Array.isArray(g.answers)||g.answers.length>TOTAL||!Number.isInteger(g.pos)||g.pos<0||g.pos>g.answers.length)return false;
 const blocks=TAKE.flatMap((x,i)=>Array(x).fill(i));
 const picked=g.order.map(id=>bank.find(q=>q.id===id));
 return typeof g.edition==="string"&&picked.every((q,i)=>q&&q.block===blocks[i]&&(!q.edition||q.edition===g.edition))&&picked.filter(q=>q.edition).length===(g.edition?8:0)&&g.rows.every(row=>Array.isArray(row)&&row.length===5&&row.every(Number.isInteger)&&row.slice().sort().join('')==='01234')&&g.answers.every(x=>Number.isInteger(x)&&x>=0&&x<5);
}
function answer(g,at,idx){
 if(at!==g.pos||at>=TOTAL||!Number.isInteger(idx)||idx<0||idx>4)return g;
 const answers=g.answers.slice();answers[at]=idx;return {...g,answers,pos:at+1};
}
function back(g){return {...g,pos:Math.max(0,g.pos-1)}}
// A response describes a pair of habits and two dimensions. No character IDs in the question bank.
function points(c,opt){
 const [a,b]=opt.axes;
 return (c.traits.includes(opt.traits[0])?4:0)+(c.traits.includes(opt.traits[1])?3:0)
  +Math.round((2*c.profile[AXES[a]]+c.profile[AXES[b]])/7);
}
// Count all equally likely paths exactly; 5^20 is smaller than Number.MAX_SAFE_INTEGER.
function midranks(matrix){
 let counts=[1];
 for(const options of matrix){
  const next=Array(counts.length+Math.max(...options)).fill(0);
  for(let j=0;j<counts.length;j++)if(counts[j])for(const x of options)next[j+x]+=counts[j];
  counts=next;
 }
 let lower=0;return counts.map(n=>{const doubledRank=lower*2+n;lower+=n;return doubledRank});
}
function prepare(chars,questions){
 const maxima=AXES.map((_,k)=>questions.reduce((s,q)=>s+Math.max(...q.opts.map(o=>o.axes[0]===k?2:o.axes[1]===k?1:0)),0));
 const mean=AXES.map((_,k)=>questions.reduce((s,q)=>s+q.opts.reduce((t,o)=>t+(o.axes[0]===k?2:o.axes[1]===k?1:0),0)/5,0));
 const rows=chars.map(char=>{
  const matrix=questions.map(q=>q.opts.map(o=>points(char,o)));
  const average=matrix.map(v=>v.reduce((s,n)=>s+n,0)/5);
  const norm=Math.hypot(...AXES.map(k=>char.profile[k]));
  const edition=questions.find(x=>x.edition)?.edition;
  const weight=char.seasonWeights?.[edition]||char.weight||1;
  return {char,weight,matrix,average,curve:midranks(matrix),unit:AXES.map(k=>char.profile[k]/norm)};
 });
 return {maxima,mean,rows,questions};
}
function rankRound(plan,answers){
 const raw=AXES.map(()=>0);
 plan.questions.forEach((q,i)=>{let [a,b]=q.opts[answers[i]].axes;raw[a]+=2;raw[b]++});
 // Centre an average draw on five. Both endpoints remain reachable.
 const user=raw.map((v,k)=>v<=plan.mean[k]?5*v/(plan.mean[k]||1):5+5*(v-plan.mean[k])/(plan.maxima[k]-plan.mean[k]||1));
 const ranked=plan.rows.map(row=>{
  let sum=0,fit=0;for(let i=0;i<answers.length;i++)sum+=row.matrix[i][answers[i]];
  for(let k=0;k<6;k++)fit+=row.unit[k]*user[k];
  return {row,char:row.char,rank:-(2*5**answers.length-row.curve[sum])*row.weight,fit};
 }).sort((a,b)=>b.rank-a.rank||b.fit-a.fit||a.char.id.localeCompare(b.char.id));
 return {user,ranked};
}
function explain(plan,answers){
 const {ranked,user}=rankRound(plan,answers);
 const [win,second]=ranked;
 const hits=plan.questions.map((q,i)=>{
  const chosen=answers[i],lift=r=>r.row.matrix[i][chosen]-r.row.average[i];
  return {q,i,chosen,main:lift(win),other:lift(second)};
 });
 const positive=hits.filter(h=>h.main>0).sort((a,b)=>b.main-a.main);
 const main=positive[0],another=positive.find(h=>h.q.block!==main.q.block)||positive[1];
 const other=hits.filter(h=>h.other>0&&h!==main&&h!==another).sort((a,b)=>(b.other-b.main)-(a.other-a.main))[0];
 const skip=new Set([win.char.id,second.char.id]);
 const facets=AXES.map((a,k)=>({a,k,value:user[k]})).sort((a,b)=>b.value-a.value).slice(0,3).map(d=>{
  const best=ranked.slice(2,20).filter(x=>!skip.has(x.char.id)).map((x,i)=>({c:x.char,v:x.char.profile[d.a]-i*.23})).sort((a,b)=>b.v-a.v)[0];
  skip.add(best.c.id);return {...d,c:best.c};
 });
 return {user,c:win.char,second:second.char,main,another,other,facets};
}
if(typeof module!=='undefined'&&module.exports)module.exports={newGame,validGame,back,answer,prepare,rankRound,explain,AXES,TAKE,points,midranks};
