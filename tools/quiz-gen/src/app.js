const $=id=>document.getElementById(id);
const root=$('app'),pop=$('pop');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const storeKey='winter.sam.2.'+MODE+'.01.';
let local=true;
function read(k){try{return JSON.parse(localStorage.getItem(storeKey+k))}catch{local=false;return null}}
function save(k,v){try{localStorage.setItem(storeKey+k,JSON.stringify(v))}catch{local=false}}
let toastTimer;function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;toastTimer=setTimeout(()=>$('toast').textContent='',2800)}
const original=id=>BANK.find(q=>q.id===id);
let palette=CHARS.find(c=>c.id===read('palette'))||CHARS[Math.floor(Math.random()*CHARS.length)];
let stage='home',lastResult,saveTimer=null,locked=false;
function rgb(h){return h.match(/[0-9a-f]{2}/ig).map(v=>parseInt(v,16))}
function luminance(rgb){return rgb.reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*(v<=10.31475?v/3294.6:((v/255+.055)/1.055)**2.4),0)}
function paint(c,key,min=5.6){
 const source=rgb(c[key]),dest=rgb(c.text),bg=luminance(rgb(c.bg));
 for(let s=0;s<=100;s+=3){
  const trial=source.map((n,i)=>Math.round(n+(dest[i]-n)*s/100));
  if((luminance(trial)+.05)/(bg+.05)>=min)return '#'+trial.map(x=>x.toString(16).padStart(2,'0')).join('');
 }
 return c.text;
}
function theme(c){
 for(const [key,v] of Object.entries({bg:c.bg,ink:c.text,light:paint(c,'accent'),accent:c.accent,sub:paint(c,'muted',5.2)}))document.body.style.setProperty('--'+key,v);
 document.documentElement.style.background=c.bg;document.querySelector('meta[name=theme-color]').content=c.bg;
}
function scroller(){window.scrollTo(0,0);const h=root.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function section(name,html,col=palette){
 clearTimeout(saveTimer);locked=false;stage=name;theme(col);root.innerHTML=html;scroller()
}
const cmd=(action,text,css='',data='')=>'<button type="button" class="'+css+'" data-act="'+action+'" '+data+'>'+text+'</button>';
const link=(url,text,css='sec')=>'<a class="'+css+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+text+'</a>';
const archive=(c,text,css)=>BASE?link(BASE+'/sam/many-faces/#'+encodeURIComponent(c.anchor),text,css):'<div class="'+css+'">'+text+'</div>';
const bar=(left,mid,right)=>'<header class="bar">'+left+'<span class="mini">'+mid+'</span>'+right+'</header>';
const spectrum=c=>'<div class="spectrum" aria-hidden="true">'+CHARS.map((z,i)=>'<i class="'+(c.id===z.id?'on':'')+'" style="--hue:'+z.accent+';--size:'+Math.round(22+38*Math.sin((i+1)/57*Math.PI)**1.3+8*Math.sin(i*3.5)+8*Math.cos(i*.82))+'%"></i>').join('')+'</div>';
const colors=['accent','bg','text','muted'];
const dots=c=>'<span class="dots" aria-hidden="true">'+colors.map(k=>'<i style="--hue:'+c[k]+'"></i>').join('')+'</span>';
const chip=()=>cmd('shuffle',dots(palette)+esc(palette.accentCN)+' · '+esc(palette.bgCN)+' <span aria-hidden="true">⟳</span>','chip','title="换张色卡" aria-label="换张色卡，当前为'+esc(palette.accentCN)+'和'+esc(palette.bgCN)+'"');
const memory=new Map();
function slot(s){return s?'season':'normal'}
function restored(s){
 const data=memory.get(slot(s))||read(slot(s));
 if(!validGame(data,BANK)||data.edition!==(s?.id||'')||data.year!==(s?.year||0))return null;
 return data;
}
function persist(g){memory.set(slot(g.edition),g);save(slot(g.edition),g)}
function label(e){return e?e.title:'常规版'}
function eventOf(g){const e=editions.find(z=>z.id===g?.edition);return e?{...e,year:g.year}:null}
function icon(e){return '<svg class="edition-icon" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+e.icon+'"/></svg>'}
let live=seasonFor(),special=!!live,game=null;
const glyph=e=>e?'<span class="row mark">'+icon(e)+e.title+'</span>':'常规版';
const season=()=>special?live:null;
function syncDate(){
 const current=seasonFor();if(live?.key===current?.key)return false;
 live=current;special=!!live;return true
}
function schedule(){
 const entries=[...editions].sort((a,b)=>a.from-b.from);
 modal('<h2>特别放映日历</h2><p class="subtle spaced">每年按北京时间开场。每场有 8 道专属题、一段片尾故事和一张限定海报。</p><div class="calendar">'+entries.map(e=>'<div class="between '+(live?.id===e.id?'today':'')+'">'+glyph(e)+'<span class="mini">'+e.when+'</span></div>').join('')+'</div><p class="subtle">'+(live?'正在放映《'+live.film+'》':'常规版全年开放。')+'</p>'+modalActions(live&&!special?cmd('toLive','切换到限定版','pri'):''));
}
function journalEntries(){
 const data=read('journal');
 return Array.isArray(data)?data.filter(x=>x&&Number.isSafeInteger(x.time)&&x.time>0&&x.time<9e12&&CHARS.some(z=>z.id===x.id)&&Array.isArray(x.user)&&x.user.length===6&&x.user.every(t=>Number.isFinite(t)&&t>=0&&t<=10)&&Number.isInteger(x.year)).slice(0,24):[];
}
function remember(g,r){
 if(g.finished)return;
 g.finished=Date.now();
 const entry={time:g.finished,id:r.c.id,user:r.user,year:g.year,edition:g.edition};
 save('journal',[entry,...journalEntries()].slice(0,24));persist(g)
}
function journal(){
 const list=journalEntries();
 const items=list.map((x,i)=>{const c=CHARS.find(z=>z.id===x.id);
 return cmd('oldPoster','<span>'+dots(c)+'<strong>'+esc(c.name)+'</strong><small>'+dateCN(x.time)+' · '+label(eventOf(x))+'</small></span><span class="mini">海报</span>','between record','data-value="'+i+'"')
 }).join('');
 modal('<h2>我的心动记录</h2><p class="subtle spaced">'+(local?'只在当前浏览器保留最近 24 次的日期、场次、角色和六维结果。点开一条，就能重印那天的海报。':'当前浏览器无法保存记录。')+'</p>'+(items||'<p class="center spaced">等第一场电影散场。</p>')+modalActions(list.length?cmd('clear','清空记录','link'):''));
}
function home(){
 syncDate();const e=season();game=restored(e);
 const left=BASE?link(BASE+'/sam/','<span class="word">For Sam</span>',''):'<span class="word">For Sam</span>';
 const tab=live?'<div class="screenings" role="group" aria-label="选择场次">'+cmd('regular','常规版','','aria-pressed="'+!e+'"')+cmd('special',glyph(live),'','aria-pressed="'+!!e+'"')+'</div>':'';
 const desc=e?'<div class="feature"><span class="edition-date mono">'+e.when+' &nbsp; / &nbsp; '+e.en.toUpperCase()+'</span><h2>《'+e.film+'》</h2><p>'+e.sub+'</p></div>':'<p class="intro">如果把你心动的瞬间剪成一部电影，<br>你会在片尾等到谁的名字？</p>';
 const resume=game&&(game.pos===TOTAL?'查看本场结果':'继续第 '+(game.pos+1)+' 题');
 section('home',bar(left,'<span class="wide">WINTER SUN &nbsp; / &nbsp; </span>VOL. 02',cmd('journal','心动记录'))+
 '<div class="cover entry '+(live?'has-event':'')+'"><div class="crest over">Sam Rockwell</div><h1>你的 <i>Sam</i></h1><div class="subtitle">不止一面</div>'+spectrum(palette)+
 '<div class="stats"><span><b>'+CHARS.length+'</b> 个角色</span><i></i><span><b>'+TOTAL+'</b> 道题</span><i></i><span><b>6</b> 个维度</span></div>'+tab+desc+
 cmd(game?'resume':'start',resume||(e?'开始限定场':'开始测试'),'pri start')+
 (game?cmd('again','重新抽题','link'):'<div class="subtle">'+(e?'含 8 道限定题':'每次从 30 道题里抽 20 道')+' · 约 3 分钟</div>')+
 '<div class="spaced">'+chip()+'</div><div class="subtle">轻点换色，揭晓时换成他的配色</div></div>'+
 '<footer class="foot"><span class="over">Winter Sun<span class="wide"> · Character Quiz</span></span>'+cmd('schedule','放映日历','link')+'</footer>');
}
function begin(){
 if(syncDate()){home();toast('场次已更新，请重新选择');return}
 const e=season();game={...newGame(BANK,Math.random,e?.id||''),year:e?.year||0};save('palette',palette.id);play()
}
function play(){
 persist(game);if(game.pos===TOTAL)return reveal();
 const n=game.pos,q=original(game.order[n]),row=game.rows[n],edition=eventOf(game);
 const prog='<div class="progress" role="progressbar" aria-label="答题进度" aria-valuemin="0" aria-valuemax="'+TOTAL+'" aria-valuenow="'+(n+1)+'">'+game.order.map((_,i)=>'<i class="'+(i<n?'done':i===n?'here':'')+'"></i>').join('')+'</div>';
 const choices=row.map((idx,i)=>cmd('pick','<span class="no">'+ABC[i]+'</span><span>'+esc(q.opts[idx].text)+'</span>','opt','data-value="'+idx+'" data-pos="'+n+'" aria-pressed="'+(idx===game.answers[n])+'"')).join('');
 const previous=n?cmd('back','上一题'):'<span class="word">Sam</span>';
 section('quiz',prog+bar(previous,'Q '+String(n+1).padStart(2,'0')+' / '+TOTAL,cmd('home',local?'暂存退出':'首页'))+
 '<article class="page entry"><div class="between"><span class="over">ACT '+['I','II','III'][q.block]+' &nbsp; · &nbsp; '+GROUPS[q.block]+'</span>'+(q.edition?glyph(edition):'')+'</div><h1 class="q-title">'+esc(q.title)+'</h1><div class="opts">'+choices+'</div>'+
 '<div class="between qfoot">'+chip()+'<span class="subtle">'+(local?'已答 '+game.answers.length+' 题':'当前浏览器无法保存')+'</span></div></article>');
}
function pick(b){
 if(locked||stage!=='quiz'||+b.dataset.pos!==game.pos)return;
 locked=true;const before=game;
 root.querySelectorAll('.opt').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));
 const next=answer(game,game.pos,+b.dataset.value);
 persist(next);
 saveTimer=setTimeout(()=>{if(stage==='quiz'&&game===before&&locked){game=next;play()}},210);
}
function stopPending(){
 if(locked){clearTimeout(saveTimer);locked=false;persist(game)}
}
function polar(i,r,C){const t=Math.PI*i/3-Math.PI/2;return [C+Math.cos(t)*r,C+Math.sin(t)*r]}
function radar(c,u){
 const profile=AXES.map(k=>c.profile[k]),pts=(vs)=>vs.map((v,i)=>polar(i,v*10,150).join(',')).join(' ');
 return '<div class="radar"><svg viewBox="0 0 300 300" role="img" aria-label="'+DIMS.map((d,i)=>d+'，你 '+u[i].toFixed(1)+'，他 '+profile[i]).join('。')+'">'+
 [2,4,6,8,10].map(t=>'<polygon points="'+pts(Array(6).fill(t))+'" fill="none" stroke="var(--rule)"/>').join('')+
 DIMS.map((d,i)=>{let [x,y]=polar(i,100,150),[a,b]=polar(i,126,150);return '<path d="M150 150L'+x+' '+y+'" stroke="var(--rule)"/><text text-anchor="middle" fill="var(--ink)" x="'+a+'" y="'+b+'" font-size="14">'+d+'</text><text text-anchor="middle" x="'+a+'" y="'+(b+15)+'" fill="var(--sub)" font-size="11.5">'+u[i].toFixed(1)+' / '+profile[i]+'</text>'}).join('')+
 '<polygon points="'+pts(profile)+'" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><polygon points="'+pts(u)+'" fill="var(--light)" fill-opacity=".19" stroke="var(--light)" stroke-width="2.5"/></svg><div class="row legend"><span><i></i>你</span><span><i></i>他</span></div></div>';
}
function swatches(c){return colors.map(k=>'<div class="pal"><i style="--hue:'+c[k]+'"></i><div>'+esc(c[k+'CN'])+'<small>'+esc(c[k+'EN'])+'</small></div><span class="mini">'+c[k].toUpperCase()+'</span></div>').join('')}
function evidence(h){return h?'<div class="evidence"><small>Q'+(h.i+1)+' · '+esc(h.q.title)+'</small>'+esc(h.q.opts[h.chosen].text)+'</div>':''}
const CLUES={
 k:'你会在意一个人事先替你想到了多少。',s:'一件小事要是能一直做下去，你就很难不动心。',x:'你喜欢来不及商量，两个人却已经动身的那一刻。',b:'在一起能把无聊的事玩出花来，这对你挺要紧。',v:'你会偏心那些没来得及掩饰的真心话。',h:'你对日常里顺手的一点照顾格外敏感。',d:'旁人一眼带过的小细节，你会记很久。',g:'你会留意一个人把平常事做得多讲究。',p:'有人在你需要的时候往前站一步，你会记在心里。',t:'你喜欢那种一句玩笑抛过去，刚好有人接得住的感觉。',c:'两个人都有份、旁人却不知情的那点默契，很容易让你心动。',n:'你会在一个人不太好意思的那几秒多看他一眼。',f:'你对一个人愿意为另一种可能改主意的瞬间很有好感。',w:'你喜欢看人高兴得一点也藏不住。',m:'你会想起事情过去很久以后，仍然留下的那一点余味。',u:'你喜欢对方放心把不够漂亮的那一面也交给你。',l:'能和一个人安安静静地待着，对你来说已经很亲密。',r:'那一点恰到好处的分寸，在你眼里也算温柔。'
};
function clue(who,hits){
 const found=hits.filter(Boolean).flatMap(h=>[...h.q.opts[h.chosen].traits].filter(t=>who.traits.includes(t)));
 if(!found.length)return '';
 const common=found.find((t,i)=>found.indexOf(t)!==i)||found[0];
 return '<p class="clue">'+CLUES[common]+'</p>'
}
const FACET=['一句话拐了个弯，你刚好听得懂。','有些话你愿意等，哪怕他要想很久。','好端端的计划，偶尔也想和人一起打乱。','你会留意一个人来不及掩饰的反应。','你很容易记住一件当时没人提起的小事。','你会回味他话里的分寸，连停顿都算。'];
const extras=[
 ['ct','你们俩的版本','散场后你们各讲了一遍今晚的事。除了在哪儿遇见、谁先开口、谁先笑出来，其他的都对得上。'],
 ['nm','被剪掉的半句','收音师忘了关麦。最后那一秒，能听见两个人同时开口，又同时说了声“你先”。'],
 ['sh','明天见','字幕走完，灯已经亮了。银幕上跳出第二天早晨的厨房，有人伸手，从柜子里又拿了一只杯子。'],
 ['xb','临时加场','放映厅里只剩下你们。银幕忽然闪了一下，把刚才两个人笑得最不像话的那一段又放了一遍。'],
 ['dg','藏在片尾的人','道具表的最后一行，单独鸣谢了一个人。理由是整部电影里，只有你注意到了那个细节。']
];
function extra(plan){
 const selected=plan.questions.map((q,i)=>q.opts[game.answers[i]].traits);
 const found=extras.find(([pair])=>[...pair].every(x=>selected.filter(t=>t.includes(x)).length>=4));
 return found?'<details class="after"><summary>✦ &nbsp; 片尾还有一幕</summary><h3>'+found[1]+'</h3><p>'+found[2]+'</p></details>':'';
}
function reveal(){
 const qs=game.order.map(original),plan=prepare(CHARS,qs);
 const r=lastResult=explain(plan,game.answers),{c,main,another,second,other,user,facets}=r;
 const e=eventOf(game);r.edition=e;remember(game,r);
 const notes=qs.map((q,i)=>'<div class="rev"><small>Q'+(i+1)+(q.edition?' · '+e.title:'')+'</small><div>'+esc(q.title)+'</div><p>'+ABC[game.rows[i].indexOf(game.answers[i])]+' · '+esc(q.opts[game.answers[i]].text)+'</p></div>').join('');
 const finale=e?'<aside class="souvenir"><div class="crest">'+glyph(e)+'</div><h2>《'+e.film+'》</h2><p>'+esc(e.epilogue)+'</p><span class="mini">'+e.year+' · '+esc(e.en.toUpperCase())+' · '+esc(c.name)+'</span></aside>':'';
 const stories=BASE?'<div class="controls spaced">'+archive(c,'翻开他的画册','sec')+c.stories.map(([path,title])=>link(BASE+path.slice(path.indexOf('/',1)),'读 AU · '+esc(title),'sec')).join('')+'</div>':'';
 section('result',bar(cmd('home','首页'),e?e.title:'THE REVEAL',cmd('journal','心动记录'))+
 '<article class="result entry"><section class="hero"><div class="crest over">'+esc(c.year)+' · '+esc(c.filmCN)+'</div><h1>'+esc(c.name)+'</h1><p>'+esc(c.tagline)+'</p>'+spectrum(c)+
 '<div class="controls">'+cmd('poster','保存结果海报','pri')+cmd('jump','回顾 '+TOTAL+' 个选择','sec')+'</div></section>'+
 '<section class="part"><span class="over">Why him</span><h2>你在这些瞬间选中了他</h2><div class="proof">'+evidence(main)+evidence(another)+'</div>'+clue(c,[main,another])+'<p class="scene">'+esc(c.scene)+'</p><blockquote class="quote"><i>“'+esc(c.line)+'”</i>'+esc(c.lineCN)+'</blockquote>'+stories+'</section>'+
 finale+'<section class="part grid"><div><span class="over">Two profiles</span><h2>你和他的六个维度</h2>'+radar(c,user)+'</div><div><span class="over">His palette</span><h2>他的色卡</h2>'+swatches(c)+'</div></section>'+
 '<section class="part"><span class="over">A close second</span><h2>差一点就是他</h2>'+archive(second,esc(second.name),'bigName')+'<p class="subtle">'+esc(second.filmCN)+'</p><p class="scene">'+esc(second.tagline)+'</p>'+(other?'<p class="subtle spaced">这一题，你也走近了他。</p>'+evidence(other)+clue(second,[other]):'')+'</section>'+
 '<section class="part"><span class="over">More than one</span><h2>你不止一面</h2>'+facets.map(({c:z,k})=>archive(z,'<b>'+DIMS[k]+'</b><div><strong>'+esc(z.name)+'</strong><small>'+esc(z.filmCN)+'</small><p>'+FACET[k]+'</p></div>','facet')).join('')+'</section>'+
 '<details id="log" class="part"><summary>回顾这 '+TOTAL+' 步</summary>'+notes+'</details>'+extra(plan)+
 '<div class="controls">'+cmd('poster','保存海报','pri')+cmd('again','重新抽题','sec')+(live&&e?cmd('standardHome','试试常规版','sec'):'')+'</div></article>',c);
}
function modal(body){pop.innerHTML=body;if(!pop.open)pop.showModal();pop.scrollTop=0}
function modalActions(middle){return '<div class="controls">'+cmd('close','返回','sec')+middle+'</div>'}
function wrap(ctx,s,w){
 const rows=[];let line='';
 for(const char of Array.from(s)){
  if(line&&ctx.measureText(line+char).width>w){rows.push(line);line=''}
  line+=char
 }
 if(line)rows.push(line);return rows;
}
function poster(result=lastResult){
 const {c,user,edition:e}=result,W=1200,H=1600,can=document.createElement('canvas');
 can.width=W;can.height=H;const ctx=can.getContext('2d'),gold=paint(c,'accent'),sub=paint(c,'muted',5.2);
 const serif='Georgia, "Songti SC", "Noto Serif CJK SC", serif';
 const write=(s,x,y,font,color=c.text,align='center',max=1020)=>{ctx.font=font;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y,max)};
 const line=(x,y,a,b,col)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=col;ctx.stroke()};
 ctx.fillStyle=c.bg;ctx.fillRect(0,0,W,H);
 ctx.lineWidth=2;ctx.strokeStyle=gold+'99';ctx.strokeRect(42,42,W-84,H-84);
 write('WINTER SUN   /   你的 Sam · 不止一面',600,123,'28px '+serif,sub);
 let step=900/CHARS.length;
 CHARS.forEach((z,i)=>{const h=z===c?78:24+21*Math.abs(Math.sin(i*.68));ctx.fillStyle=z.accent;ctx.fillRect(150+i*step,200-h/2,step-4,h)});
 write(c.year+'   ·   '+c.filmCN,600,301,'36px '+serif);
 write(c.name,600,436,'italic bold 124px '+serif,gold);
 let size=43,rows;do{ctx.font=size+'px '+serif;rows=wrap(ctx,c.tagline,955);if(rows.length<4)break;size--}while(size>30);
 rows.forEach((s,i)=>write(s,600,565+(i-(rows.length-1)/2)*65,size+'px '+serif));
 line(105,710,1095,710,gold+'60');write('YOUR PROFILE',343,809,'26px monospace',sub);write('HIS PALETTE',855,809,'26px monospace',sub);
 function poly(data,stroke,fill){ctx.beginPath();data.forEach((v,i)=>{let [a,b]=polar(i,v*16,0);ctx[i?'lineTo':'moveTo'](343+a,1104+b)});ctx.closePath();ctx.strokeStyle=stroke;if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.stroke()}
 for(let m=2;m<=10;m+=2)poly(Array(6).fill(m),sub+'75');
 ctx.lineWidth=4;ctx.setLineDash([10,8]);poly(AXES.map(k=>c.profile[k]),c.text);ctx.setLineDash([]);poly(user,gold,gold+'35');
 DIMS.forEach((d,i)=>{let [x,y]=polar(i,220,0);write(d,343+x,1114+y,'30px '+serif)});
 write('实线 你   ·   虚线 他',343,1400,'24px '+serif,sub);
 colors.forEach((key,i)=>{let y=895+124*i;ctx.fillStyle=c[key];ctx.fillRect(635,y,76,76);ctx.strokeStyle=sub;ctx.lineWidth=1.5;ctx.strokeRect(635,y,76,76);write(c[key+'CN'],735,y+30,'33px '+serif,c.text,'left',344);write(c[key+'EN'],735,y+69,'italic 26px '+serif,sub,'left',344)});
 line(105,1445,1095,1445,gold+'60');if(e){
  ctx.save();ctx.translate(99,1472);ctx.scale(1.42,1.42);ctx.strokeStyle=gold;ctx.lineWidth=1.75;ctx.stroke(new Path2D(e.icon));ctx.restore();
  write(e.year+'    '+e.title+'    /    '+e.en.toUpperCase(),616,1501,'29px '+serif,gold,'center',850);
  write('《'+e.film+'》',616,1541,'25px '+serif,sub,'center',850);
 }else write('SAM ROCKWELL     ✦     CHARACTER QUIZ     /     02',600,1513,'24px monospace',sub);
 const img=can.toDataURL('image/png');
 modal('<h2>你的角色海报</h2><img alt="'+esc(c.name)+' 的匹配海报" src="'+img+'"><p class="posterhelp">手机可以长按图片保存。海报只展示角色、色卡和六维图，不含答题明细。</p>'+modalActions('<a class="pri" download="Winter-Sam-'+(e?e.id+'-'+e.year+'-':'')+c.id+'.png" href="'+img+'">下载 PNG</a>'));
}
async function act(e){
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 const action=b.dataset.act;
 if(action==='pick'){pick(b);return}
 if(locked&&action==='shuffle')return;
 stopPending();
 switch(action){
  case 'start':begin();break;
  case 'home':home();break;
  case 'resume':if(syncDate())home();else play();break;
  case 'regular':special=false;home();break;
  case 'special':special=true;home();break;
  case 'standardHome':special=false;home();break;
  case 'schedule':schedule();break;
  case 'journal':journal();break;
  case 'toLive':pop.close();special=true;home();break;
  case 'oldPoster':{
    const item=journalEntries()[+b.dataset.value];if(!item){journal();break}
    poster({c:CHARS.find(z=>z.id===item.id),user:item.user,edition:eventOf(item)});break
  }
  case 'clear':modal('<h2>清空心动记录？</h2><p class="spaced">本机的历史海报将无法从记录里找回。当前场次的进度和已存到相册的图片不受影响。</p>'+modalActions(cmd('clearAll','确认清空','pri')));break;
  case 'clearAll':save('journal',[]);pop.close();toast(local?'心动记录已清空':'浏览器不允许修改本地记录');break;
  case 'again':modal('<h2>重新抽一组题？</h2><p class="spaced">只替换当前场次的答题进度，已存的心动记录会保留。</p>'+modalActions(cmd('restart','重新开始','pri')));break;
  case 'restart':pop.close();if(stage==='result'&&game.edition&&game.edition!==live?.id){home();break}palette=shuffled(CHARS.filter(c=>c!==palette))[0];begin();break;
  case 'back':game=back(game);play();break;
  case 'shuffle':{
   const next=shuffled(CHARS.filter(c=>c!==palette))[0];palette=next;save('palette',next.id);theme(next);
   root.querySelector('.chip').outerHTML=chip();const sp=root.querySelector('.spectrum');if(sp)sp.outerHTML=spectrum(next);
   root.querySelector('.chip').focus({preventScroll:true});break
  }
  case 'poster':poster();break;
  case 'jump':$('log').open=true;$('log').scrollIntoView();break;
  case 'close':pop.close();break;

 }
}
root.addEventListener('click',act);pop.addEventListener('click',act);
document.addEventListener('keydown',e=>{
 if(stage!=='quiz'||pop.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
 const i=ABC.indexOf(e.key.toUpperCase());if(i>=0&&e.key.length===1){e.preventDefault();pick(root.querySelectorAll('.opt')[i])}
});
function checkSchedule(){
 if(stage==='home'&&syncDate()){if(pop.open)pop.close();home()}
}
window.addEventListener('pageshow',checkSchedule);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSchedule()});
setInterval(checkSchedule,60000);
home();
