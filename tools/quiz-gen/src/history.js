'use strict';
// Keep the 2.0 key and record shape. Backup files contain results only.
function createJournal(storage,key,chars,events){
 const ids=new Set(chars.map(c=>c.id)),scenes=new Set(events.map(e=>e.id));
 const format='winter-sam-results-v1';
 const identity=x=>[x.time,x.edition,x.id,...x.user].join('|');
 function clean(x){
  if(!x||!Number.isSafeInteger(x.time)||x.time<=0||x.time>=9e12||!ids.has(x.id)||
     !Array.isArray(x.user)||x.user.length!==6||x.user.some(v=>!Number.isFinite(v)||v<0||v>10)||
     !Number.isInteger(x.year)||!(x.edition===''?x.year===0:scenes.has(x.edition)&&x.year>=1970&&x.year<=2255)||
     (x.second!=null&&!ids.has(x.second)))throw Error('Invalid result');
  const out={time:x.time,edition:x.edition,year:x.year,id:x.id,user:x.user.slice()};
  if(x.second)out.second=x.second;
  return out;
 }
 function merge(...lists){
  const seen=new Map();
  for(const list of lists)for(const item of list){
   const x=clean(item),id=identity(x);
   if(!seen.has(id)||!seen.get(id).second&&x.second)seen.set(id,x);
  }
  return [...seen.values()].sort((a,b)=>b.time-a.time);
 }
 // Failed writes remain available in this tab for a manual backup.
 // Never replace unreadable data or silently prune old results to free space.
 let unsaved=[],unreadable=false;
 function list(){
  try{
   const raw=storage().getItem(key),data=raw===null?[]:JSON.parse(raw);
   if(!Array.isArray(data))throw Error('Invalid history');
   const rows=merge(data,unsaved);
   unreadable=false;
   return rows;
  }catch{unreadable=true;return unsaved.slice()}
 }
 function write(rows){
  if(unreadable)return false;
  try{storage().setItem(key,JSON.stringify(rows));unsaved=[];return true}
  catch{return false}
 }
 function record(x){
  const rows=merge(list(),[x]);
  if(write(rows))return true;
  unsaved=merge(unsaved,[x]);return false;
 }
 function backup(rows){return JSON.stringify({format,results:merge(rows)})}
 function parse(raw){
  const data=JSON.parse(raw);
  if(!data||data.format!==format||!Array.isArray(data.results)||!data.results.length)throw Error('Invalid backup');
  return merge(data.results);
 }
 function restore(rows){
  const old=list(),combined=merge(old,rows);
  return write(combined)?combined.length-old.length:null;
 }
 function clear(){
  list();
  if(unreadable||!write([]))return false;
  return true;
 }
 return {list,record,backup,parse,restore,clear,identity,
  get status(){return unreadable?'unreadable':unsaved.length?'temporary':'saved'}};
}
function clockCN(ms){return new Date(ms+28800000).toISOString().slice(11,16)}
function moveMonth(ym,change){
 const [year,month]=ym.split('.').map(Number);
 return new Date(Date.UTC(year,month-1+change,1)).toISOString().slice(0,7).replace('-','.');
}
function monthData(ym,rows,formatDay=dateCN){
 const [y,m]=ym.split('.').map(Number);
 const offset=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7;
 const days=new Date(Date.UTC(y,m,0)).getUTCDate();
 const all=[],byDay=Array.from({length:days},()=>[]);
 for(const row of rows){
  const date=formatDay(row.time);
  if(date.slice(0,7)!==ym)continue;
  all.push(row);byDay[+date.slice(-2)-1].push(row);
 }
 return {offset,days,byDay,all};
}
if(typeof module!=='undefined'&&module.exports)module.exports={createJournal,moveMonth,monthData,clockCN};

// All screens in the journal use a snapshot so calendar buttons keep pointing
// to the same record even while another tab finishes a round.
let book;
const pageSize=12;
function remember(g,r){
 if(g.finished)return;
 const time=Date.now();
 const saved=results.record({time,edition:g.edition,year:g.year,id:r.c.id,second:r.second.id,user:r.user});
 g.finished=time;
 persist(g);
 if(!saved)toast('这次结果只在当前页面，建议先导出备份。');
}
function resultShortcut(){
 const entry=results.list().find(x=>x.time===game.finished&&x.id===lastResult.c.id);
 const text=entry?(results.status==='saved'?'已存入心动记录':'暂存在本页，点此备份'):'查看心动记录';
 return cmd('journal',text+'  ›','link history-hint');
}
function journal(){
 const rows=results.list();
 const ym=dateCN(rows[0]?.time||Date.now()).slice(0,7);
 book={rows,ym,day:0,page:0,mode:'month',top:0};
 renderBook();
}
function bookChar(row){return CHARS.find(c=>c.id===row.id)}
function bookButton(action,title,value='',cls='',attrs=''){
 return cmd('book-'+action,title,cls,'data-value="'+esc(value)+'" '+attrs);
}
function whenRow(x){
 return '<time datetime="'+new Date(x.time).toISOString()+'">'+dateCN(x.time)+' &nbsp;'+clockCN(x.time)+'</time> · '+label(eventOf(x));
}
function bookMonth(){
 const {ym,day,rows}=book,month=monthData(ym,rows);
 const now=dateCN(Date.now()),thisMonth=now.slice(0,7);
 const [y,m]=ym.split('.');
 const last=[thisMonth,dateCN(rows[0]?.time||Date.now()).slice(0,7)].sort().pop();
 const head='<div class="between month-head">'+bookButton('month','‹',-1,'turn','aria-label="上个月"'+(ym<='1970.01'?' disabled':''))+
  '<h3 aria-live="polite">'+y+' 年 '+Number(m)+' 月</h3>'+
  bookButton('month','›',1,'turn','aria-label="下个月"'+(ym>=last?' disabled':''))+'</div>';
 let cells=[...'一二三四五六日'].map(t=>'<span class="weekday">'+t+'</span>').join('')+
  '<span aria-hidden="true"></span>'.repeat(month.offset);
 for(const [index,hits] of month.byDay.entries()){
  const d=index+1,today=ym===thisMonth&&d===Number(now.slice(-2));
  const title=m+' 月 '+d+' 日，'+hits.length+' 次测试';
  const marks=hits.slice(0,3).map(row=>'<i style="--dot:'+bookChar(row).accent+'"></i>').join('');
  const face='<span>'+d+'</span><span class="date-dots" aria-hidden="true">'+marks+'</span>';
  const cls='day'+(today?' today-date':'');
  cells+=hits.length?bookButton('day',face,d,cls+' dated','aria-pressed="'+(d===day)+'" aria-label="'+title+'"'):
   '<span class="'+cls+'"'+(today?' aria-current="date"':'')+'>'+face+'</span>';
 }
 const visible=day?month.byDay[day-1]:month.all;
 const legend=day?m+' 月 '+day+' 日 · '+visible.length+' 次':'本月 '+visible.length+' 次';
 const reset=day?bookButton('day','看整月',0,'link'):ym!==thisMonth?bookButton('today','回到本月','','link'):'';
 const calendar='<section class="book-calendar">'+head+'<div class="month-days">'+cells+'</div>'+
  '<p class="date-tip">圆点是当天测到的角色色，点日期看结果。</p></section>';
 const records='<section class="book-list"><div class="between month-total"><h3>'+legend+'</h3>'+reset+'</div>'+
  (visible.length?bookSlice(visible,false):'<p class="book-empty">'+(rows.length?'这个月还没有记录。':'答完第一场，就会在这里留下一个彩色圆点。')+'</p>')+'</section>';
 return '<div class="month-layout">'+calendar+records+'</div>';
}
function bookRecord(row,compact){
 const c=bookChar(row),index=book.indices.get(row);
 const heading='<span class="record-when">'+whenRow(row)+'</span>'+
  '<span class="record-name">'+dots(c)+'<strong>'+esc(c.name)+'</strong></span>';
 const body='<span>'+heading+(compact?'':'<small>'+esc(c.filmCN)+'</small>')+
  '</span><span aria-hidden="true" class="record-arrow">›</span>';
 return bookButton('detail',body,index,'record between','aria-label="'+dateCN(row.time)+' '+clockCN(row.time)+' '+label(eventOf(row))+' '+esc(c.name)+' 查看详情"');
}
function bookSlice(rows,table){
 const count=Math.ceil(rows.length/pageSize);
 book.page=Math.max(0,Math.min(book.page,count-1));
 const start=pageSize*book.page,items=rows.slice(start,start+pageSize);
 const pages=count<2?'':'<div class="between book-pages">'+bookButton('page','上一页',-1,'link',book.page?'':'disabled')+
  '<span class="mini">'+(book.page+1)+' / '+count+'</span>'+bookButton('page','下一页',1,'link',book.page===count-1?'disabled':'')+'</div>';
 if(!table)return items.map(x=>bookRecord(x,false)).join('')+pages;
 const header='<tr><th scope="col">场次与角色</th>'+DIMS.map(d=>'<th scope="col">'+d+'</th>').join('')+'</tr>';
 const values=items.map(x=>'<tr><th scope="row">'+bookRecord(x,true)+'</th>'+
  x.user.map((v,i)=>'<td'+(v===Math.max(...x.user)?' class="peak"':'')+'><span class="score-label">'+DIMS[i]+'</span>'+
  '<span>'+v.toFixed(1)+'</span><i style="--score:'+(v*10).toFixed(1)+'%"></i></td>').join('')+'</tr>').join('');
 return '<table class="scorebook" aria-label="历次六维得分"><thead>'+header+'</thead><tbody>'+values+'</tbody></table>'+pages;
}
function compareBook(){
 if(!book.rows.length)return '<p class="book-empty">完成测试后，就能在这里对照每次的六维分数。</p>';
 return '<p class="date-tip">每项满分 10 分，按完成时间从近到远排列。点角色看详情。</p>'+bookSlice(book.rows,true);
}
function bookFrame(html,back){
 modal('<div class="book">'+(back?'<div class="between book-back">'+bookButton('back','‹ 返回记录','','link')+cmd('close','关闭','link')+'</div>':'')+html+'</div>');
}
function renderBook(restore=false){
 const {rows,mode}=book;
 book.indices=new Map(rows.map((x,i)=>[x,i]));
 const head='<div class="between book-top"><div><span class="over">For Sam &nbsp;/&nbsp; Journal</span><h2>心动记录</h2></div>'+
  cmd('close','关闭','link')+'</div><p class="book-stats">测了 <b>'+rows.length+'</b> 次，遇见 <b>'+new Set(rows.map(x=>x.id)).size+'</b> 个角色</p>';
 const views='<div class="screenings" role="group" aria-label="查看方式">'+
  bookButton('view','心动日历','month','','aria-pressed="'+(mode==='month')+'"')+
  bookButton('view','六维对照','scores','','aria-pressed="'+(mode==='scores')+'"')+'</div>';
 const note=results.status==='unreadable'?'无法读取本机记录。新结果暂存在本页，请先导出备份。':
  results.status==='temporary'?'部分结果只保留在当前页面，关闭前请先导出备份。':
  '按北京时间记录，仅保存在此浏览器的当前网址下。换设备或清理浏览器前，记得先备份。';
 const tools='<div class="book-footer"><p>'+note+'</p><div class="book-tools">'+
  (rows.length?bookButton('download','导出备份','','link'):'')+
  bookButton('upload','导入备份','','link')+'<input type="file" id="book-file" accept=".json,application/json" hidden>'+
  (rows.length?bookButton('clear','清空记录','','link'):'')+'</div></div>';
 bookFrame(head+views+(mode==='month'?bookMonth():compareBook())+tools,false);
 if(restore){
  const trigger=pop.querySelector('[data-act="book-detail"][data-value="'+book.selected+'"]');
  trigger?.focus({preventScroll:true});pop.scrollTop=book.top;
 }
}
function bookDetail(){
 const row=book.rows[book.selected],c=bookChar(row),other=CHARS.find(z=>z.id===row.second),e=eventOf(row);
 const info='<section class="old-result"><p class="record-when">'+whenRow(row)+'</p><h2>'+esc(c.name)+'</h2>'+
  '<p>'+esc(c.filmCN)+(e?' · 《'+esc(e.film)+'》':'')+'</p>'+spectrum(c)+
  '<p>'+esc(c.tagline)+'</p>'+(other?'<p class="runner">差一点就是 <i>'+esc(other.name)+'</i></p>':'')+'</section>';
 bookFrame(info+'<div class="old-profile">'+radar(c,row.user)+'<div>'+swatches(c)+'</div></div>'+
  '<div class="controls">'+bookButton('poster','保存这次的海报','','pri')+'</div>',true);
}

function journalMessage(text){
 const alert=pop.querySelector('.book-alert')||document.createElement('p');
 alert.className='book-alert';alert.setAttribute('role','status');alert.textContent=text;pop.querySelector('.book')?.prepend(alert);pop.scrollTop=0;
}
async function previewBackup(file){
 if(!file||!pop.open)return;
 const owner=book;
 try{
  if(file.size>16*1024*1024)throw Error('Large file');
  const rows=results.parse(await file.text());
  if(!pop.open||book!==owner)return;
  book.incoming=rows;
  const matches=new Set(results.list().map(results.identity));
  const count=rows.filter(row=>!matches.has(results.identity(row))).length;
  bookFrame('<h2>合并心动记录？</h2><p>备份里有 '+rows.length+' 次结果，其中 '+count+' 次是新记录。重复的结果会自动跳过，原来的记录和答题进度会保留。</p>'+
   '<div class="controls">'+bookButton('merge','确认合并','','pri')+'</div>',true);
 }catch{if(pop.open&&book===owner)journalMessage('没有导入。请选择从心动记录导出的完整 JSON 备份。')}
}
function bookAction(action,b){
 const n=+b.dataset.value;
 switch(action){
  case 'view':book.mode=b.dataset.value;book.page=0;break;
  case 'page':book.page+=n;break;
  case 'day':book.day=n===book.day?0:n;book.page=0;break;
  case 'month':book.ym=moveMonth(book.ym,n);book.day=book.page=0;break;
  case 'today':book.ym=dateCN(Date.now()).slice(0,7);book.day=book.page=0;break;
  case 'detail':book.selected=n;book.top=pop.scrollTop;bookDetail();return;
  case 'detailBack':bookDetail();return;
  case 'poster':{
   const row=book.rows[book.selected];
   poster({c:bookChar(row),user:row.user,edition:eventOf(row)},true);return;
  }
  case 'back':book.incoming=null;renderBook(true);return;
  case 'download':{
   const file=new Blob([results.backup(results.list())],{type:'application/json'});
   const a=document.createElement('a');a.download='Sam-Journal-'+dateCN(Date.now())+'.json';a.href=URL.createObjectURL(file);
   pop.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return;
  }
  case 'upload':{
   book.top=pop.scrollTop;book.selected=null;
   const input=$('book-file');input.value='';input.onchange=()=>previewBackup(input.files[0]);input.click();return;
  }
  case 'merge':{
   const added=results.restore(book.incoming);
   if(added===null){journalMessage('没有写入。请检查浏览器的存储权限与剩余空间。');return}
   journal();journalMessage(added?'已合并 '+added+' 次新结果。':'记录已经齐全，没有重复添加。');return
  }
  case 'clear':
   book.top=pop.scrollTop;book.selected=null;
   bookFrame('<h2>清空本机的心动记录？</h2><p>清空后需要备份才能恢复。当前场次的答题进度和已存到相册的图片不受影响。</p>'+
    '<div class="controls">'+bookButton('confirmClear','确认清空','','sec')+'</div>',true);return;
  case 'confirmClear':
   if(!results.clear()){journalMessage('无法清空，请检查浏览器的存储权限。');return}
   journal();journalMessage('已清空心动记录。');return;
  default:return;
 }
 renderBook();
 const current=action==='day'?pop.querySelector('[data-act="book-day"][aria-pressed="true"]'):
  pop.querySelector('[data-act="book-'+action+'"][data-value="'+b.dataset.value+'"]');
 current?.focus({preventScroll:true});
}

