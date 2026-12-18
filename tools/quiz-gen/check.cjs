const {bank,chars,editions}=require('./build.js'),{newGame,validGame,answer,back,prepare,rankRound,explain,points,midranks}=require('./src/core.js');
const assert=require('node:assert/strict');
let seed=21212026;function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
const byId=id=>bank.find(q=>q.id===id),g=newGame(bank,rand);
assert(validGame(g,bank));assert(!validGame({...g,order:[]},bank));assert(!validGame({...g,rows:g.rows.map(()=>[0,1,2,3,3])},bank));
let a=answer(g,0,2);let rev=back(a);assert.equal(answer(rev,1,3),rev);a=answer(rev,0,4);assert.deepEqual(a.answers,[4]);for(let i=1;i<20;i++)a=answer(a,i,i%5);assert(validGame(a,bank));assert.equal(a.answers.length,20);
assert.deepEqual(midranks([[0,0,1,1,2]]),[2,6,9]);

const {seasonFor}=require('./src/editions.js');
const at=iso=>seasonFor(Date.parse(iso+'+08:00'));
for(const [stamp,name] of Object.entries({
 '2026-12-18T00:00':'noel','2026-12-25T23:59':'noel','2026-12-26T00:00':'midnight','2027-01-07T23:59':'midnight',
 '2027-01-08T00:00':undefined,'2027-02-14T23:59':'valentine','2027-08-31T23:59':'summer','2027-09-01T00:00':'cinema','2027-11-06T12:00':'birthday','2027-11-09T00:00':undefined
}))assert.equal(at(stamp)?.id,name,stamp);
assert.equal(at('2027-01-01T12:00').year,2026);
for(const yr of [2026,2027,2028]){
 const counts={};for(let i=Date.UTC(yr,0,1);i<Date.UTC(yr+1,0,1);i+=86400000){const id=seasonFor(i)?.id;if(id)counts[id]=(counts[id]||0)+1}
 assert.deepEqual(counts,{midnight:13,noel:25,summer:62,cinema:61,birthday:8,valentine:8});
}
for(const q of bank){
 assert.equal(new Set(q.opts.map(o=>o.text)).size,5);
 for(const o of q.opts)assert(chars.filter(c=>[...o.traits].some(t=>c.traits.includes(t))).length>=10);
}
for(const edition of ['',...editions.map(z=>z.id)]){
const seen={},wins=Object.fromEntries(chars.map(c=>[c.id,0])), rounds=Number(process.argv[2]||500);let ties=0,missing=0,worst=0,same=0;
for(let i=0;i<rounds;i++){
 const game=newGame(bank,rand,edition);assert(validGame(game,bank));const q=game.order.map(byId);
 assert.equal(q.filter(t=>t.edition).length,edition?8:0);if(edition)assert.equal(q[0].edition,edition);
 assert(q.every(t=>!t.edition||t.edition===edition));const p=prepare(chars,q);assert(p.mean.every((m,k)=>m>0&&p.maxima[k]>m));
 for(let j=0;j<200;j++){
  const pick=game.rows.map(r=>r[Math.floor(rand()*5)]),{ranked:r,user}=rankRound(p,pick);
  wins[r[0].char.id]++;ties+=Number(r[0].rank===r[1].rank);assert(user.every(v=>v>=0&&v<=10));
  if(!seen[r[0].char.id])seen[r[0].char.id]={game,pick};
  if(j%10===0){
   const e=explain(p,pick);if(!e.main||!e.another||!e.other)missing++;
   assert.equal(new Set([e.c.id,e.second.id,...e.facets.map(t=>t.c.id)]).size,5);
   assert.equal(e.c.id,r[0].char.id);
  }
 }
}
const sorted=Object.entries(wins).sort((a,b)=>a[1]-b[1]);console.log({edition:edition||'regular',total:rounds*200,reachable:Object.keys(seen).length,ties,missing,min:sorted[0],max:sorted.at(-1)});
 if(rounds>=100){assert.equal(Object.keys(seen).length,chars.length);assert.equal(missing,0)}
}
