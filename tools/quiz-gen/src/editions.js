'use strict';
// Inclusive windows by month and day in Shanghai. A season that crosses Jan 1
// keeps the year in which it began so a December save still works in January.
const editions=[
 {id:'noel',from:1201,to:1225,title:'圣诞限定',en:'Christmas',when:'12.01 – 12.25',film:'树下的第七份礼物',sub:'雪落下来以前，和谁一起逛完最后一个摊位？',epilogue:'你们把最后一个纸盒拆了才发现，里面装着去年圣诞节丢掉的那只小铃铛。他把它系在门把手上。后来每次听到铃响，你都知道他回来了。',icon:'M9 21h30v19H9zM6 15h36v7H6zM21 15h6v25h-6zM24 15C24 3 11 2 13 10Q14 15 24 15C24 3 37 2 35 10Q34 15 24 15Z'},
 {id:'midnight',from:1226,to:107,title:'跨年限定',en:'Midnight',when:'12.26 – 01.07',film:'明年见，就在一分钟后',sub:'倒数还没开始，你已经转过头去找谁了？',epilogue:'你们看了两次零点。街上的钟快了半分钟，他手机上的慢了半分钟。两次他都很认真地跟你说新年快乐，第二次，手就没再松开。',icon:'M24 6a18 18 0 1 1-.01 0M24 10v3M24 35v3M10 24h3M35 24h3M24 16v8l-6 5M19 3h10'},
 {id:'valentine',from:207,to:214,title:'情人节限定',en:'Valentine',when:'02.07 – 02.14',film:'落款处空了两行',sub:'如果今天可以先说一句真心话，你想说给谁听？',epilogue:'走到楼下你才问他，卡片上为什么空了两行。他说第一行本来打算签名，第二行想留给你。你拿走他的笔，写下了下次见面的日期。',icon:'M4 11h40v27H4zM4 12l16 12M44 12L28 24M4 38l13-12M44 38L31 26M24 32l-6-6c-4-6 3-9 6-4 3-5 10-2 6 4z'},
 {id:'summer',from:701,to:831,title:'盛夏公路',en:'Summer Drive',when:'07.01 – 08.31',film:'下一站，随便哪里',sub:'带一张唱片，留一个副驾的位置。谁会和你一起绕远路？',epilogue:'还车前他在遮阳板里找到一张收据。你翻过来，背面是第一天两个人随手写的路线。你们照着念了一遍，居然只去过第一个地方。',icon:'M5 29h38M14 25a10 10 0 0 1 20 0M24 5v5M10 11l4 4M38 11l-4 4M4 23h5M39 23h5M19 29 7 43M29 29l12 14M24 32v3M24 39v4'},
 {id:'cinema',from:901,to:1031,title:'秋日影院',en:'Autumn Cinema',when:'09.01 – 10.31',film:'散场后再走一站',sub:'字幕都滚完了，你还想跟谁多坐一会儿？',epilogue:'走到第二个路口，他终于想起片子里那条街的名字。你停下脚步看他，原来这一路你们俩都在想，怎么才能把刚才那场电影再聊久一点。',icon:'M5 10h38v9a5 5 0 0 0 0 10v9H5v-9a5 5 0 0 0 0-10zM32 10v4M32 18v4M32 26v4M32 34v4M17 18l9 6-9 6z'},
 {id:'birthday',from:1101,to:1108,title:'Sam 生日周',en:'Birthday Screening',when:'11.01 – 11.08',film:'多放一遍，好吗',sub:'为他留一张生日场的票。灯亮时，你想先看见谁？',epilogue:'散场以后，他把两张票根并排放好，一张写着十一月五日，另一张写着十一月六日。你提醒他，过了午夜就该换个人许愿了。他笑着把蜡烛重新点了一遍。',icon:'M5 40h38M8 40V23q0-4 5-4h22q5 0 5 4v17M8 26q4 9 8 0 4 9 8 0 4 9 8 0 4 9 8 0M15 19v-7M24 19v-9M33 19v-7M15 9V6M24 7V3M33 9V6'}
];
function seasonFor(ms=Date.now()){
 const day=new Date(ms+28800000),md=(day.getUTCMonth()+1)*100+day.getUTCDate();
 const e=editions.find(x=>x.from<=x.to?md>=x.from&&md<=x.to:md>=x.from||md<=x.to);
 if(!e)return null;
 const year=day.getUTCFullYear()-(e.from>e.to&&md<=e.to?1:0);
 return {...e,year,key:e.id+'-'+year};
}
function dateCN(ms){return new Date(ms+28800000).toISOString().slice(0,10).replaceAll('-','.')}
if(typeof module!=='undefined'&&module.exports)module.exports={editions,seasonFor,dateCN};
