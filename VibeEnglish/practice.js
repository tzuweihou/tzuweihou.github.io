'use strict';
const $ = id => document.getElementById(id);
const all = s => Array.from(document.querySelectorAll(s));
const scenes = [
 {image:'transit_directions',clip:'help',role:'路人',task:'找到最近的車站',context:'你在陌生的街區看著地圖，一位路人走過來。',line:'Hi there! Do you need help finding something?',zh:'嗨！你在找什麼嗎？需要幫忙嗎？',word:'finding',meaning:'動詞 find 的 -ing 形式，在這裡指「找到」。',responses:[
 ['Where’s the station?','車站在哪裡？','It’s right around the corner, next to the café.'],
 ['How do I get to the station?','請問車站怎麼走？','Go straight and turn left at the café.'],
 ['Could you point me toward the nearest station?','可以指一下最近的車站在哪個方向嗎？','Of course! See that clock tower? The station is just behind it.']]},
 {image:'restaurant_order',clip:'order',role:'服務生',task:'點一份自己喜歡的早餐',context:'你在餐廳坐下，服務生來幫你點餐。',line:'Hi! What can I get you today?',zh:'嗨！今天想點什麼呢？',word:'get',meaning:'動詞，這裡是「幫你拿、為你準備」。',responses:[
 ['A cheese omelet, please.','請給我一份起司歐姆蛋。','Sure! Would you like toast with that?'],
 ['I’ll have the pancakes, please.','我想點鬆餅。','Great choice! Would you like fresh berries on top?'],
 ['Could I get the breakfast special without bacon?','請問早餐特餐可以不加培根嗎？','Of course. We can give you mushrooms instead.']]},
 {image:'airport_checkin',clip:'airport',role:'地勤人員',task:'在機場辦理報到',context:'你抵達報到櫃檯，要搭早班飛機到倫敦。',line:'Good morning. Where are you flying today?',zh:'早安，今天要飛往哪裡呢？',word:'flying',meaning:'動詞 fly 的 -ing 形式，這裡指「搭飛機前往」。',responses:[
 ['London, please.','要去倫敦。','May I see your passport, please?'],
 ['I’m flying to London this morning.','我今天早上要飛去倫敦。','Are you checking any bags today?'],
 ['I’d like to check in for my flight to London.','我想辦理飛往倫敦的班機報到。','Certainly. Could I have your passport and booking reference?']]}
];
let current=0;
const saved=new Set();
const audio=new Audio();
let playing;
function stopAudio(){
 audio.pause();
 if(playing){playing.setAttribute('aria-pressed','false');playing=null;}
}
audio.onended=stopAudio;
all('[data-clip]').forEach(b=>b.onclick=async()=>{
 const same=playing===b;stopAudio();
 if(same)return;
 playing=b;
 audio.src='assets/'+b.dataset.clip+'.wav';
 b.setAttribute('aria-pressed','true');
 try{await audio.play()}catch(e){if(e.name!=='AbortError'){stopAudio();$('status').textContent='無法播放示範音檔。'}}
});
function fold(id,target,open){
 $(id).setAttribute('aria-expanded',String(open));$(target).hidden=!open;
}
$('translate').onclick=()=>{
 fold('translate','zh',$('zh').hidden);
 $('translate').lastChild.textContent=$('zh').hidden?'看翻譯':'收起翻譯';
};
$('lookup').onclick=()=>fold('lookup','definition',$('definition').hidden);
$('hints').onclick=()=>fold('hints','options',$('options').hidden);
function bookmark(){
 const yes=saved.has(current);
 $('save').setAttribute('aria-pressed',String(yes));
 $('save').querySelector('span').textContent=yes?'已收藏':'收藏';
}
$('save').onclick=()=>{saved.has(current)?saved.delete(current):saved.add(current);bookmark()};
function showScene(index,mode='talk'){
 stopAudio();$('status').textContent='';current=index;const s=scenes[index];
 all('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
 $('scene-art').src='assets/cover_'+s.image+'.webp';
 $('scene-art').alt=all('[data-scene]')[index].textContent;
 $('mission').textContent=s.task;$('context').textContent=s.context;
 $('who').textContent=s.role;$('play').dataset.clip=s.clip;
 const [a,z]=s.line.split(s.word);
 const word=document.createElement('button');word.lang='en';word.textContent=s.word;
 word.onclick=()=>$('lookup').click();
 $('line').replaceChildren(a,word,z);
 $('zh').textContent=s.zh;
 $('word').textContent=s.word;$('meaning').textContent=s.meaning;
 $('lookup').textContent='查詞 · '+s.word;
 $('translate').lastChild.textContent='看翻譯';
 fold('translate','zh',false);fold('lookup','definition',mode==='word');fold('hints','options',mode==='hints');
 $('answer').hidden=false;$('result').hidden=true;bookmark();
 $('options').replaceChildren();
 for(const [sentence,cn,reply] of s.responses){
  const b=document.createElement('button'),en=document.createElement('b'),t=document.createElement('span');
  en.lang='en';en.textContent=sentence;t.textContent=cn;b.append(en,t);
  b.onclick=()=>{
   stopAudio();$('mine').textContent=sentence;$('follow').textContent=reply;
   $('result').hidden=false;$('answer').hidden=true;
   $('status').textContent=reply;$('next').focus({preventScroll:true});
  };
  $('options').append(b);
 }
}
all('[data-scene]').forEach((b,i)=>b.onclick=()=>showScene(i));
$('restart').onclick=()=>showScene(current);
$('next').onclick=()=>{const n=(current+1)%scenes.length;showScene(n);all('[data-scene]')[n].focus({preventScroll:true});$('scenarios').scrollIntoView()};
all('[data-mode]').forEach(b=>b.onclick=()=>{
 showScene(current,b.dataset.mode);
 const target=({talk:'hints',word:'lookup',hints:'hints'})[b.dataset.mode];
 $(target).focus({preventScroll:true});
 (matchMedia('(max-width:720px)').matches && b.dataset.mode!=='talk'?document.querySelector('.chat'):$('scenarios')).scrollIntoView();
});
showScene(0);
const rows=all('#versions details').slice(4);
function showOlder(open){
 rows.forEach(d=>{d.hidden=!open;if(!open)d.open=false;});
 $('more').firstChild.textContent=open?'收合歷史版本':'查看歷史版本';
 $('more').setAttribute('aria-expanded',String(open));
}
showOlder(false);
$('more').onclick=()=>{
 const wasOpen=$('more').getAttribute('aria-expanded')==='true';
 showOlder(!wasOpen);
 if(wasOpen)$('release-log').scrollIntoView();
 else rows[0].querySelector('summary').focus({preventScroll:true});
};
const menu=document.querySelector('.menu');
function menuState(open){
 menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'關閉選單':'開啟選單');
 $('nav').classList.toggle('open',open);
}
menu.onclick=()=>{
 const opened=!$('nav').classList.contains('open');
 menuState(opened);
 if(opened)$('nav').querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menuState(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menuState(false)});
const sections=all('main section[id]');
function updateNav(){
 document.querySelector('header').classList.toggle('raised',scrollY>8);
 const active=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.4 && s.getBoundingClientRect().bottom>100);
 all('#nav a').forEach(a=>{
  const match=active.find(s=>'#'+s.id===a.hash);
  if(match && (active.length===1||location.hash===a.hash))a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 });
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('hashchange',updateNav);
updateNav();
