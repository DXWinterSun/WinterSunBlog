// Fit modest per-character corrections for overlapping profiles on synthetic rounds.
// Fixed calibration samples; check.cjs uses independent dates and draws.
const {bank,chars,editions}=require('./build.js'),{newGame,prepare}=require('./src/core.js'),fs=require('fs');
function calibrate(edition){
let seed=19861106;const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const byId=id=>bank.find(q=>q.id===id), K=chars.length, N=180000;
const scores=new Float64Array(N*K),weights=new Float64Array(K).fill(1);
let at=0;
for(let round=0;round<N/150;round++){
 const g=newGame(bank,rand,edition),p=prepare(chars,g.order.map(byId));
 for(let j=0;j<150;j++){
  const pick=g.rows.map(()=>Math.floor(rand()*5));
  for(const row of p.rows){
   let sum=0;for(let k=0;k<20;k++)sum+=row.matrix[k][pick[k]];
   scores[at++]=2*5**20-row.curve[sum];
  }
 }
}
for(let pass=0;pass<22;pass++){
 const counts=new Array(K).fill(0);
 for(let i=0;i<scores.length;i+=K){
  let best=Infinity,w=-1;
  for(let k=0;k<K;k++){const s=scores[i+k]*weights[k];if(s<best){best=s;w=k}}
  counts[w]++;
 }
 if(pass===21)console.log(edition||'regular',pass,Math.min(...counts),Math.max(...counts));
 for(let k=0;k<K;k++)weights[k]=Math.max(.32,Math.min(2.3,weights[k]*(counts[k]*K/N)**.125));
}
const data=Object.fromEntries(chars.map((c,k)=>[c.id,+weights[k].toFixed(5)]));return data;
}
const save=(name,data)=>fs.writeFileSync(require('node:path').join(__dirname,'src',name),JSON.stringify(data,null,2)+'\n');
save('calibration.json',calibrate(''));
save('season-weights.json',Object.fromEntries(editions.map(e=>[e.id,calibrate(e.id)])));
