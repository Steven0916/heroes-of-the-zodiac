'use strict';
const main=document.querySelector('#main');
const live=document.querySelector('#live');
const countNode=document.querySelector('#counter');
const SAVE='heroes-of-the-zodiac-v1';
const freshDraft=()=>({stage:0,line:0,puzzle:0,work:freshWork()});
const freshSave=()=>({name:'',avatar:0,ready:false,completed:0,visited:0,restored:0,ratings:islands.map(()=>[0,0,0]),stats:islands.map(()=>({right:0,total:0})),font:0,audio:false,draft:freshDraft()});
let state=freshSave(),storage=true;
const clampInt=(value,max)=>Number.isInteger(value)?Math.max(0,Math.min(max,value)):0;
try {
  const saved=JSON.parse(localStorage.getItem(SAVE)||'{}')||{};
  state.name=typeof saved.name==='string'?saved.name.slice(0,22):'';
  state.avatar=clampInt(saved.avatar,2);
  state.ready=saved.ready===true;
  state.completed=state.ready?clampInt(saved.completed,12):0;
  state.restored=state.completed===12?clampInt(saved.restored,12):0;
  state.visited=state.ready?Math.max(state.completed,clampInt(saved.visited,Math.min(12,state.completed+1))):0;
  if(state.ready&&state.completed<12&&clampInt(saved.draft?.stage,4)>0)state.visited=state.completed+1;
  state.font=clampInt(saved.font,2);
  state.audio=saved.audio===true;
  if(Array.isArray(saved.stats))state.stats=state.stats.map((entry,i)=>{
    const old=saved.stats[i];
    return Number.isSafeInteger(old?.total)&&Number.isSafeInteger(old.right)&&old.right>=0&&old.right<=old.total?{total:old.total,right:old.right}:entry;
  });
  if(Array.isArray(saved.ratings))state.ratings=state.ratings.map((row,i)=>row.map((_,j)=>clampInt(saved.ratings[i]?.[j],3)));
  if(state.completed<12&&state.ready&&saved.draft){
    const d=saved.draft;
    state.draft={...freshDraft(),stage:clampInt(d.stage,4),line:clampInt(d.line,5)};
    if(d.work){
      const puzzle=clampInt(d.puzzle,2),q=puzzleFor(islands[state.completed],puzzle);
      const step=clampInt(d.work.step,goal(q));
      const done=step===goal(q)&&d.work.done===true;
      state.draft.puzzle=puzzle;
      state.draft.work={step:done?step:Math.min(step,goal(q)-1),done,
        mistakes:clampInt(d.work.mistakes,1000),hints:clampInt(d.work.hints,2),
        rating:done?Math.max(1,clampInt(d.work.rating,3)):0};
    }
  }
}catch{storage=false;}
function save(){
  try{localStorage.setItem(SAVE,JSON.stringify(state));storage=true;document.dispatchEvent(new Event('zodiac:saved'));}
  catch{storage=false;}
}
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=s=>'<button type="button" class="btn read" data-read="'+escapeHtml(s)+'">◖ 朗讀</button>';
const button=(id,text,look='')=>'<button type="button" class="btn '+look+'" id="'+id+'">'+text+'</button>';
const navButton=(page,text,look='')=>'<button type="button" class="btn '+look+'" data-nav="'+page+'">'+text+'</button>';
const heading=(label,title,sub='')=>'<div class="head"><div><p class="eyebrow">'+label+'</p><h1 tabindex="-1">'+title+'</h1>'+(sub?'<p class="sub">'+sub+'</p>':'')+'</div></div>';
const name=()=>state.name.trim()||'星空旅人';
const zodiacPaths=[
  'M12 21V12C12 6 8 3 5 5S3 11 6 11M12 12C12 6 16 3 19 5S21 11 18 11',
  'M3 4C5 4 6 8 12 8S19 4 21 4M12 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12',
  'M5 4Q12 7 19 4M5 20Q12 17 19 20M8 5V19M16 5V19',
  'M19 8Q16 4 8 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6M5 16q3 4 11 2a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  'M9 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0C9 11 6 4 13 4s7 5 4 9c-2 3-2 8 3 6',
  'M3 7q2-4 4 0v12V8q2-5 5 0v11V8q3-5 5 0v9c0 4 4 4 5 1s-4-5-7 1',
  'M3 18h18M3 14h6a4.5 4.5 0 1 1 6 0h6',
  'M2 7q2-4 4 0v12V8q2-5 5 0v11V8q3-5 5 0v9q0 4 5 2M18 16l4 3-4 3',
  'M4 20 20 4M12 4h8v8M6 10l8 8',
  'M3 6q3-2 5 1l3 8 3-9c3-4 7-1 5 3l-5 10c-1 3 7 2 7-2 0-3-5-3-6 0',
  'm3 9 4-3 5 3 5-3 4 3M3 16l4-3 5 3 5-3 4 3',
  'M6 4q7 8 0 16M18 4q-7 8 0 16M3 12h18'
];
const symbol=u=>'<svg class="zglyph" aria-hidden="true" viewBox="0 0 24 24"><path d="'+zodiacPaths[u.i]+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const templeIcon='<svg class="temple-icon" viewBox="0 0 48 36" aria-hidden="true"><path class="temple-roof" d="M1 13 24 2l23 11-3 4H4Z"/><path class="temple-columns" d="M8 17h5v12H8zm9 0h5v12h-5zm9 0h5v12h-5zm9 0h5v12h-5z"/><path class="temple-steps" d="M5 29h38v3H5zm-3 3h44v2H2z"/><path class="temple-inlay" d="m24 6 14 7H10z"/></svg>';
const labels=['抵達','聽故事','認星星','玩小遊戲','拿星光'];
let igniting=false,page='home',introStep=0,current=0,chapter=null,replay=false,transit=null,climbTimer=null,suspendedPage=null,notedIsland=0;
let islandHint='',summitHint='';
// 朗讀的實作在 voice.js
function stopReading(){narrator.stop();}
function say(s){narrator.speak(s);}
function announce(s){live.textContent=s;}
function show(newPage){
  clearTimeout(climbTimer);
  if(newPage!==page)stopReading();
  page=newPage;
  if(newPage!=='home')igniting=false;
  render(true);
}
function updateChapter(){
  if(!replay){state.draft=chapter;save();}
}
function homeView(){
  // 剛領完星光：回到神殿，看新的一簇火焰在時鐘上點燃
  const action=igniting?button('skipClimb',state.completed===12?'前往山頂':'前往下一宮','gold'):button(state.ready?'resume':'begin','開始冒險','gold');
  return '<section class="mast"><div class="wrap hero"><div class="hero-body"><p class="eyebrow">'+(igniting?'星火點燃了':'月夜聖域 · 十二宮大冒險')+'</p><h1 tabindex="-1">'+(igniting?'第 '+state.completed+' 道<span>星火</span>':'英雄<span>星座冒險</span>')+'</h1><p class="lead">'+(igniting?(state.completed===12?'十二道星火全部亮起，<br>神殿的時鐘重新轉動了！':'神殿時鐘上的火焰又亮了一簇，<br>繼續往下一宮前進吧。'):'風暴打碎了星空地圖。<br>登上十二宮，把星光找回來。')+'</p><div class="actions">'+action+'</div><p class="hero-note">'+(state.ready?escapeHtml(name())+'，已尋回 '+state.completed+' / 12 道星光。':'適合國小 3～6 年級 · 可使用觸控或鍵盤操作')+'</p></div><figure class="temple-frame" role="img" aria-label="雷雲籠罩的古希臘星空神殿，星象盤仍泛著藍光"><figcaption>奧林帕斯山 · 風暴之夜</figcaption></figure></div></section>'+
    '<div class="wrap home-strip"><article><em aria-hidden="true">⌖</em><div><b>登上十二座宮殿</b><span>一座一座宮殿，認識十二個星座。</span></div></article><article><em aria-hidden="true">✧</em><div><b>讀懂星圖</b><span>聽神話、連星星、辨認亮星。</span></div></article><article><em aria-hidden="true">❖</em><div><b>重建整片夜空</b><span>將星光送回奧林帕斯山。</span></div></article></div>';
}
function avatar(n){
  return '<span class="avatar-art figure-art" aria-hidden="true">'+heroSvg(n)+'</span>';
}
function introView(){
  const [title,copy]=voyage.intro[introStep];
  const end=introStep===3;
  return '<section class="wrap scene"><div class="panel scene-card intro-grid"><figure class="temple-frame intro-art '+(['','stars-back','mountain-art','mountain-art'][introStep])+'">'+(introStep===1?owl():introStep===3?brassCompass():'')+'<figcaption>'+['星空地圖碎裂','雅典娜的委託','奧林帕斯十二宮','領取星象羅盤'][introStep]+'</figcaption></figure><div class="intro-body"><p class="eyebrow">序章 · '+(introStep+1)+' / 4</p><h1 tabindex="-1">'+title+'</h1><p>'+copy+'</p>'+
    (end?'<div><label for="travelerName">旅人名字</label><input id="travelerName" maxlength="22" autocomplete="off" placeholder="星空旅人" value="'+escapeHtml(state.name)+'"></div><div><h3>選擇旅人外觀</h3><div class="avatars" aria-label="三種旅人外觀">'+voyage.avatars.map((a,i)=>'<button class="avatar" type="button" data-avatar="'+i+'" aria-pressed="'+(state.avatar===i)+'">'+avatar(i)+a.name+'</button>').join('')+'</div></div><p class="kit">已備妥：星象羅盤</p>':'')+
    '<div class="actions">'+(end?button('launch','領取羅盤並登山','gold'):button('forward','下一幕','gold')+button('skip','跳至旅人設定','quiet'))+(introStep?button('backIntro','上一幕','quiet'):'')+read(copy)+'</div></div></div></section>';
}
function braziers(){
  return '<span class="gate-braziers" aria-hidden="true"><i></i><i></i></span>';
}
// 宮殿外觀：palaces.webp 裡有 5 座神殿，輪流使用並左右翻轉做出變化
const palaceLooks=[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1],[0,0],[1,0],[2,0],[3,1],[4,0]];
function palaceArt(i){
  const [kind,flip]=palaceLooks[i];
  const sign=i<12?'<span class="palace-sign" style="--ax:'+((i%4)*100/3)+'%;--ay:'+(Math.floor(i/4)*50)+'%"></span>':'';
  return '<span class="palace-art'+(flip?' flip':'')+'" style="--kind:'+(kind*25)+'%"></span>'+sign;
}
// 地圖上的神殿本身就是按鈕
function palaceGate(u,i){
  const [x,y,w]=mapLayouts[narrowMap.matches?'port':'land'][i];
  const [kind,flip]=palaceLooks[i];
  const done=i<state.completed,locked=i>state.completed,next=!done&&!locked;
  const label=u?.palace??'山頂神殿';
  const status=done?'已點亮':locked?'尚未解鎖':'可前往';
  const accessible=(u?label+'（'+u.name+'）':label)+'，'+status;
  const cue=transit?.from===i?' lighting':transit?.to===i?' approach':'';
  return '<button type="button" class="palace-gate shrine '+(done?'done':locked?'locked':'next')+cue+'" style="--gate-x:'+x+'%;--gate-y:'+y+'%;--gate-w:'+w+'%;--delay:-'+(i*.37).toFixed(2)+'s" data-island="'+i+'" aria-label="'+accessible+'" '+(locked||page==='transit'?'disabled':'')+'>'+
    '<span class="shrine-body" aria-hidden="true">'+(next?'<i class="beam"></i><i class="ring"></i>':'')+(locked?'':'<i class="halo"></i>')+
    '<span class="palace-art'+(flip?' flip':'')+'" style="--kind:'+(kind*25)+'%"></span>'+
    (done?'<i class="flame left"></i><i class="flame right"></i>':'')+
    (locked?(i<12?'<i class="shadow-sign" style="'+spriteAt(i)+'"></i>':'')+'<i class="padlock"></i>':'')+
    (next?'<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i><i class="pointer"><b>'+(u?u.symbol+'\uFE0E':'★')+'</b></i>':'')+
    '</span><span class="gate-label">'+label+'</span></button>';
}
function sanctuaryScene(moving){
  useMapLayout();
  const path=stairPath(voyage.ascent);
  const last=state.completed+(moving?0:1);
  const open=stairPath(voyage.ascent.slice(0,last));
  const from=transit?.from??state.completed,to=transit?.to??from;
  const [x1,y1]=voyage.ascent[from],[x2,y2]=voyage.ascent[to];
  const freshPath=moving?'<path class="stair-open stair-new" d="'+stairPath([[x1,y1],[x2,y2]],from)+'"/>':'';
  const traveler=moving?'<span class="climb-marker" style="--from-x:'+x1+'%;--from-y:'+y1+'%;--to-x:'+x2+'%;--to-y:'+y2+'%" aria-hidden="true">'+avatar(state.avatar)+'</span>':'';
  return '<div class="sanctuary '+(moving?'sanctuary-transit':'')+'" aria-label="奧林帕斯山石階，依黃道順序連接十二座宮殿">'+
    '<svg class="sanctuary-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="stair-edge" d="'+path+'"/><path class="stairs" d="'+path+'"/><path class="stair-open" d="'+open+'"/>'+freshPath+'<path class="stair-flow" d="'+open+'"/></svg>'+
    islands.map(palaceGate).join('')+palaceGate(null,12)+traveler+'</div>';
}
function sanctuaryView(moving=false){
  const next=islands[state.completed];
  const destination=next?.palace??'山頂神殿';
  const subtitle=moving?'宮門火盆、石階依序亮起。':
    next?'直接點地圖上的宮殿就能進入。每通過一宮，就開啟下一段石階。':'十二格星火全亮。登上山頂神殿，完成最後的星光排列。';
  return '<section class="wrap scene moon-sanctuary">'+heading(moving?'沿階而上':'月夜聖域',moving?'前往'+destination:'黃道十二宮',subtitle)+sanctuaryScene(moving)+
    '<div class="sanctuary-controls"><p class="legend"><strong>暖金</strong> 已認識　<strong>月白</strong> 可前往　<strong>灰色</strong> 未解鎖</p><div class="actions" style="margin:0">'+(moving?button('skipClimb','直接抵達','gold'):state.ready?button('resume',next?'挑戰'+destination:'登上山頂神殿','gold'):button('begin','從序章開始','gold'))+'</div></div></section>';
}
// 角色圖在 4×3 圖庫裡的位置
const spriteAt=i=>'--ax:'+((i%4)*100/3)+'%;--ay:'+(Math.floor(i/4)*50)+'%';
const sealed=i=>'<span class="sealed" style="'+spriteAt(i)+'" role="img" aria-label="尚未解鎖"></span>';
function portrait(u){
  return '<div class="portrait" style="--ax:'+((u.i%4)*100/3)+'%;--ay:'+(Math.floor(u.i/4)*50)+'%"></div>';
}
function art(u){
  return '<div class="artbox" role="img" aria-label="'+escapeHtml(u.figure)+'的陶器彩繪">'+portrait(u)+'</div>';
}
function palaceRelief(u){
  return '<figure class="palace-relief" role="img" aria-label="'+u.palace+'的'+u.relief+'" style="--palace-tone:'+u.color+'">'+
    '<div class="relief-tablet" aria-hidden="true">'+portrait(u)+'</div></figure>';
}
// 過關時星座逐一點亮：從第 1 顆星出發，每次畫一條接著亮星的連線，畫到哪顆就亮哪顆
function lightingPlan(u){
  const start=.7,step=.45,draw=.4;
  const lit=u.points.map(()=>null);
  lit[0]=start;
  const waiting=[...u.edges],lines=[];
  let time=start+.3;
  while(waiting.length){
    const k=Math.max(0,waiting.findIndex(([p,q])=>lit[p]!==null||lit[q]!==null));
    let [from,to]=waiting.splice(k,1)[0];
    if(lit[from]===null)[from,to]=[to,from];
    lines.push({from,to,at:time});
    if(lit[to]===null)lit[to]=time+draw*.85;
    time+=step;
  }
  return {lit:lit.map(v=>v??start),lines,end:time};
}
function playStarSound(fanfare){
  const plan=lightingPlan(islands[current]);
  voyageAudio.reward(plan.lit,plan.end,fanfare);
}
function reliefReveal(u){
  const plan=lightingPlan(u);
  const lines=plan.lines.map(({from,to,at})=>{
    const [x1,y1]=u.points[from],[x2,y2]=u.points[to];
    return '<line class="light-line" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" style="transform-origin:'+x1+'px '+y1+'px;animation-delay:'+at.toFixed(2)+'s"/>';
  }).join('');
  // 星光從四面八方飛來，聚到每顆星的位置
  const motes=u.points.map(([x,y],i)=>'<b class="mote" aria-hidden="true" style="left:'+x+'%;top:'+y+'%;--fx:'+Math.round(Math.cos(i*2.4)*130)+'px;--fy:'+Math.round(Math.sin(i*2.4)*95)+'px;--from:'+Math.max(0,plan.lit[i]-.75).toFixed(2)+'s"></b>').join('');
  const stars=u.points.map(([x,y],i)=>'<span class="point light-star'+(i===u.bright?' bright':'')+'" style="left:'+x+'%;top:'+y+'%;--at:'+plan.lit[i].toFixed(2)+'s" aria-hidden="true">'+starGlyph(u,i)+(i===u.bright?'<i style="animation-delay:'+plan.end.toFixed(2)+'s">'+u.star+'</i>':'')+'</span>').join('');
  return '<figure class="relief-reveal" style="--palace-tone:'+u.color+'">'+
    '<div class="night-board reveal-board" role="img" aria-label="'+u.name+'星圖與神話浮雕。點亮的代表星為'+u.star+'。">'+
    spaceDots()+'<span class="reward-halo" style="--end:'+plan.end.toFixed(2)+'s" aria-hidden="true"></span><span class="reward-halo second" style="--end:'+(plan.end+.3).toFixed(2)+'s" aria-hidden="true"></span><div class="reveal-relief" style="--done:'+plan.end.toFixed(2)+'s" aria-hidden="true"><div class="pottery">'+portrait(u)+'</div></div>'+
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+motes+stars+'</div>'+
    '<div class="actions">'+button('replayStars','再看一次點亮','quiet')+'</div>'+
    '<figcaption><strong>'+u.relief+'與'+u.name+'星圖</strong><span>'+u.watch+' 浮雕是神話想像，星星位置依實際天空繪製。</span></figcaption></figure>';
}
function spaceDots(){
  return '<span class="sky-layers" aria-hidden="true"><i class="far"></i><i class="mid"></i><i class="near"></i></span>';
}
function starBoard(u){
  const [x,y]=u.points[u.bright];
  return '<div class="night-board" aria-label="'+u.name+'的星圖，代表亮星是'+u.star+'">'+spaceDots()+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+chartLines(u,()=>true)+'</svg>'+chartDots(u,i=>i!==u.bright)+'<span class="point bright" style="left:'+x+'%;top:'+y+'%" aria-hidden="true">'+starGlyph(u,u.bright)+'<i>'+u.star+'</i></span></div>';
}
function starFacts(u){
  return '<dl class="learn-facts"><div><dt>最佳觀測時節</dt><dd>'+u.season+'，以臺灣附近的晚間觀測為例。</dd></div><div><dt>天空中的位置</dt><dd>'+u.position+'</dd></div><div><dt>代表亮星</dt><dd>'+u.star+'（<span lang="en">'+u.starLatin+'</span>）</dd></div></dl>';
}
function islandRatings(u){
  return ''; // 不在畫面上顯示評分，分數仍留給老師看
}
function islandRatingsHidden(u){
  return '<ol class="rating-list" aria-label="三關最高評價">'+state.ratings[u.i].map((n,i)=>'<li><span>'+puzzleNames[puzzlePaths[u.i][i]]+'</span><b aria-label="'+(n?n+' 顆星，共 3 顆':'尚無評價')+'">'+starsLabel(n)+'</b></li>').join('')+'</ol>';
}
function steps(){
  return '<ol class="steps" aria-label="登宮流程">'+labels.map((l,i)=>'<li class="'+(i===chapter.stage?'here':i<chapter.stage?'passed':'')+'" '+(i===chapter.stage?'aria-current="step"':'')+'>'+(i+1)+' '+l+'</li>').join('')+'</ol>';
}
function islandBody(u){
  if(chapter.stage===0)return '<div class="island-grid moon-chamber" style="--palace-tone:'+u.color+'"><section class="panel gate-welcome">'+palaceRelief(u)+'<p class="eyebrow">'+u.stone+'</p><h2 class="arrival-note">抵達'+u.palace+'</h2><p class="sub">'+u.speaker+'在宮門等候。</p><div class="actions">'+button('meet','聽守宮使者說故事','gold')+'</div></section><aside class="panel"><div class="guide-owl">'+owl()+'<div><h3>偷偷告訴你</h3><p>'+u.watch+'</p></div></div><p class="sub">神話場景 · '+u.port+'</p><div class="actions">'+read('偷偷告訴你。'+u.watch)+'</div></aside></div>';
  if(chapter.stage===1){
    const line=u.dialogue[chapter.line];
    return '<div class="island-grid"><section class="panel talk-panel"><p class="eyebrow">故事時間 · 希臘神話</p><h2 tabindex="-1">'+u.speaker+'</h2><div class="line-dialogue"><p>第 '+(chapter.line+1)+' / '+u.dialogue.length+' 句</p><blockquote tabindex="-1">'+line+'</blockquote></div><div class="actions">'+(chapter.line?button('prevLine','上一句','quiet'):'')+(chapter.line===u.dialogue.length-1?button('learn','前往夜空','gold'):button('nextLine','下一句','gold'))+read(line)+readAll(u)+'</div><p class="sub story-note">'+u.takeaway+'</p></section><aside class="panel">'+palaceRelief(u)+'<p class="sub">'+u.relief+'</p></aside></div>';
  }
  if(chapter.stage===2)return '<div class="island-grid"><section class="panel"><p class="eyebrow">星空小秘密</p><h2 tabindex="-1">'+u.name+'的夜空</h2>'+starBoard(u)+'<p class="sub">'+u.watch+'</p><details class="more"><summary>更多小知識</summary><p class="sub">星圖依實際星星方向繪製，星點距離未按比例。</p>'+starFacts(u)+'</details><div class="actions">'+button('puzzles','去玩小遊戲','gold')+read(u.clue+'。'+u.position+'。代表亮星是'+u.star+'。最佳觀測時節是'+u.season+'。')+'</div></section><aside class="panel"><h2>'+u.speaker+'</h2>'+art(u)+'<details class="more"><summary>再看一次故事</summary><p class="sub">'+u.dialogue[0]+'</p><p class="sub">'+u.takeaway+'</p></details><div class="actions">'+readAll(u)+'</div></aside></div>';
  if(chapter.stage===3)return '<div class="island-grid">'+puzzlePanel(u,chapter,islandHint)+'<aside class="panel"><div class="guide-owl">'+owl()+'<div><h3>雅典娜的貓頭鷹</h3><p class="sub">猜錯沒關係！再試一次，我會幫你。</p></div></div><p class="guard-note">'+u.watch+'</p>'+islandRatings(u)+'</aside></div>';
  return '<section class="panel reward moon-reward"><p class="eyebrow" style="justify-content:center">過關啦！</p><h2 tabindex="-1">'+u.palace+'的星圖揭曉</h2>'+reliefReveal(u)+
    '<p class="sub">獲得 '+u.name+'徽章 · 神話信物 <span class="token">'+u.token+'</span></p>'+islandRatings(u)+
    '<div class="actions">'+button('claim',replay?'返回十二宮':current===11?'點亮最後星火，前往山頂':'點亮星火，前往下一宮','gold')+read(u.watch+' '+u.takeaway)+'</div></section>';
}
function readAll(u){return '<button class="btn read" type="button" data-read="'+escapeHtml(u.dialogue.join(''))+'">朗讀整段</button>';}
function islandView(){
  const u=islands[current];
  return '<section class="wrap scene"><div class="actions return">'+navButton('sanctuary','返回十二宮','quiet')+'</div>'+heading(replay?'重訪宮殿':'第 '+(current+1)+' 宮',u.palace+' · '+u.name)+steps()+'<div id="islandContent">'+islandBody(u)+'</div></section>';
}
function journal(){
  return '<section class="wrap scene">'+heading('我的冒險','冒險日記','去過的宮殿都記在這裡，想聽故事隨時回來。')+pageBack()+
    (state.ready?'<div class="panel traveler-profile">'+avatar(state.avatar)+'<div><b>'+escapeHtml(name())+'</b><p class="sub">'+voyage.avatars[state.avatar].name+' · 持有星象羅盤</p></div></div>':'')+
    '<div class="journal">'+islands.map(u=>{
      const done=u.i<state.completed;
      const visited=canReadIsland(u.i);
      return '<article class="panel '+(visited?'':'locked')+'">'+(visited?'<span class="seal" aria-hidden="true">'+symbol(u)+'</span>':sealed(u.i))+'<h3>'+u.palace+'</h3><p class="sub">'+u.name+'</p>'+
        (visited?'<div class="journal-actions"><button class="btn" type="button" data-review="'+u.i+'">翻開日記</button>'+(done?'<button class="btn gold" type="button" data-practice="'+u.i+'">再玩小遊戲</button>':'')+'</div>':'<p class="sub">去過才會解鎖喔</p>')+
        (visited?islandRatings(u):'')+'</article>';
    }).join('')+'</div><p class="sub">'+(storage?'你的冒險進度保存在目前使用的瀏覽器。':'目前無法在這個瀏覽器儲存進度。')+'</p></section>';
}
// 雅典娜的貓頭鷹（縱紋腹小鴞）：底圖加上一層眼瞼圖，用 CSS 做眨眼
function owl(){
  return '<span class="owl" role="img" aria-label="雅典娜的貓頭鷹，停在橄欖枝上"><img src="owl.webp" alt=""><img class="owl-lids" src="owl-blink.webp" alt=""></span>';
}
function eclipticSwatch(second){
  const earth=second?176:44, far=second?16:204;
  return '<svg viewBox="0 0 220 86" aria-hidden="true"><ellipse cx="110" cy="43" rx="66" ry="27" fill="none" stroke="#9cadc2" stroke-dasharray="5 4"/><path d="M'+earth+' 43H'+far+'" stroke="#efc683" stroke-width="2"/><path d="m'+(second?far+8:far-8)+' 37 '+(second?-8:8)+' 6 '+(second?8:-8)+' 6" fill="none" stroke="#efc683" stroke-width="2"/><circle cx="'+earth+'" cy="43" r="9" fill="#8cc8fa"/><circle cx="110" cy="43" r="12" fill="#f4c269"/><g fill="#fff0cb">'+[-8,0,8].map((dx,i)=>'<circle cx="'+(far+dx)+'" cy="'+[26,32,63][i]+'" r="2"/>').join('')+'</g></svg>';
}
function eclipticDiagram(){
  return '<figure class="ecliptic"><div class="ecliptic-grid"><div>'+eclipticSwatch(false)+'<strong>地球在位置一 · 背景星區 A</strong></div><div>'+eclipticSwatch(true)+'<strong>地球在位置二 · 背景星區 B</strong></div></div><figcaption>藍點是地球，金點是太陽。箭頭表示從地球望向太陽及其背景的方向。這張圖未按比例繪製，請勿直視太陽。</figcaption></figure>'+
    '<ol class="ecliptic-route" aria-label="傳統十二星座加上現代黃道經過的蛇夫座">'+islands.map(u=>'<li>'+u.name+'</li>'+(u.i===7?'<li class="extra">蛇夫座</li>':'')).join('')+'</ol>';
}
function guide(){
  const notes=[
    ['星座是人為劃分的星空區域','天文學家把全天分成 88 個有邊界的星座區域。星點連線幫我們認出方向。兩顆星即使看起來很近，在太空中仍可能相隔很遠。'],
    ['黃道是什麼？','地球一年繞太陽一圈。我們在不同位置朝太陽望去時，太陽背後的星空方向會改變。把一年中太陽在天空中的視位置連起來，就是黃道。遊戲的宮殿順序沿用傳統十二星座的排序。按現代星區邊界，黃道也通過天蠍座和射手座之間的蛇夫座。'],
    ['什麼時候適合觀星？','每張觀星筆記提供臺灣附近晚間容易觀察的大約時節。實際狀況會隨日期、時間、天氣和光害改變。'],
    ['星座能決定人的個性嗎？','星座能幫我們辨認夜空。古人也會用神話記住星圖。天文學用觀測和能檢驗的證據研究宇宙。占星術用星星推論人的個性和命運，缺乏可靠的科學證據，因此不是科學。星座無法決定人的個性或命運。']
  ];
  return '<section class="wrap scene"><div class="guide">'+heading('雅典娜的使者','貓頭鷹秘笈')+'<div class="panel guide-owl">'+owl()+'<div><p>'+voyage.guide+'</p><div class="actions">'+read(voyage.guide)+'</div></div></div>'+
    notes.map(([title,copy],i)=>'<section class="panel"><h2>'+title+'</h2><p>'+copy+'</p>'+(i===1?eclipticDiagram():'')+'<div class="actions">'+read(title+'。'+copy)+'</div></section>').join('')+
    '<section class="panel"><h3>天文資料</h3><ul><li><a href="https://www.iau.org/IAU/IAU/Astronomy-FAQs/Constellations.aspx" target="_blank" rel="noopener">國際天文聯會 · 星座名稱與邊界</a></li><li><a href="https://nightsky.jpl.nasa.gov/media/documents/resources/0SolSysManual.pdf#page=71" target="_blank" rel="noopener">NASA／JPL · 黃道上的星座</a></li><li><a href="https://www.constellation-guide.com/constellations-by-month/" target="_blank" rel="noopener">Constellation Guide · 每月觀星參考</a></li></ul></section></div></section>';
}
const finalOrder=[7,2,10,4,0,9,1,11,5,8,3,6];
function roundSky(n,animated){
  return '<div class="restored" role="img" aria-label="已放回 '+n+' 道星光的星空圓盤">'+spaceDots()+'<span class="skywheel" aria-hidden="true"></span><div class="skycenter"><span aria-hidden="true">☉</span><p>星空地圖 · '+n+' / 12</p></div>'+islands.map((u,i)=>{
    const a=(30*i-90)*Math.PI/180;
    return '<span class="restored-marker '+(i<n?'lit':'dim')+'" style="left:'+(50+38*Math.cos(a))+'%;top:'+(50+37*Math.sin(a))+'%;--delay:'+(animated?i*.12:0)+'s" aria-hidden="true">'+symbol(u)+'</span>';
  }).join('')+'</div>';
}
function summit(){
  const n=state.restored;
  const done=n===12;
  const guideLine=done?'你讓星圖重新完整，也把古人的故事和夜空中的線索一起帶了回來。雅典娜授予你星空旅人的稱號。':'點亮一閃一閃的那一個，把十二道星光一個一個放回夜空。';
  return '<section class="wrap scene"><div class="final">'+heading('終章 · 奧林帕斯山頂',done?'夜空重新完整':'修復宙斯的星圖')+
    '<div class="panel guide-owl">'+owl()+'<div><h3>'+ (done?'雅典娜授予旅人證書':'雅典娜的最後委託')+'</h3><p class="sub">'+guideLine+'</p><div class="actions">'+read(guideLine)+'</div></div></div>'+
    roundSky(n,done)+
    (done?'<section class="cert" id="certificate"><p class="eyebrow">奧林帕斯山 · 雅典娜頒授</p><div class="seal" aria-hidden="true">✦</div><h2>星空旅人證書</h2><p class="name">'+escapeHtml(name())+'</p><p>已通過奧林帕斯黃道十二宮，集齊星光並依黃道傳統順序修復星空地圖。</p><div class="actions">'+button('print','列印證書','gold')+'</div></section><div class="actions">'+navButton('journal','回冒險日記')+navButton('sanctuary','再看十二宮','quiet')+'</div>':
    '<div class="panel"><h2 tabindex="-1">星光排列</h2><div class="final-slots" aria-label="依序放置的十二個位置">'+islands.map((u,i)=>'<div class="final-slot '+(i<n?'placed':'')+'"><small>第 '+(i+1)+' 道</small>'+(i<n?'<strong>'+u.name+'</strong>':'<span>尚未放置</span>')+'</div>').join('')+'</div><div class="final-choices" aria-label="可選星光">'+finalOrder.map(i=>'<button class="btn'+(i===n?' glow-next':'')+'" data-finale="'+i+'" type="button" '+(i<n?'disabled':'')+'>'+islands[i].name+'</button>').join('')+'</div><p class="feedback" id="summitFeedback" role="status">'+(summitHint||'已放回 '+n+' / 12 道星光。')+'</p><div class="actions">'+button('summitClue','查看下一道線索','quiet')+navButton('sanctuary','查看十二宮','quiet')+'</div></div>')+'</div></section>';
}
function render(focus=false){
  countNode.textContent='✦ 星光 '+state.completed+' / 12';
  countNode.setAttribute('aria-label','開啟星象羅盤，已收集 '+state.completed+' / 12 道星光');
  document.querySelectorAll('.navbar nav button').forEach(b=>{
    const section=page==='transit'||page==='island'||page==='summit'?'sanctuary':page==='notes'?'journal':page;
    if(b.dataset.nav===section)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  main.innerHTML=({home:homeView,intro:introView,sanctuary:sanctuaryView,transit:()=>sanctuaryView(true),island:islandView,journal,guide,summit,compass:compassView,notes:()=>islandNotes(islands[notedIsland]),report:reportView,sky:()=>'<section class="wrap scene" id="skyRoot">'+heading('真實的夜空','星空','抬頭找星座，和全班一起點亮星空。')+pageBack()+'</section>',teacher:()=>'<section class="wrap scene" id="teacherRoot">'+heading('老師專區','老師後台','建立班級、查看學習紀錄。')+pageBack()+'</section>'})[page]();
  document.dispatchEvent(new Event('zodiac:rendered'));
  voyageAudio.setScene(page==='island'&&chapter.stage===0?'gate':page);
  if(focus){
    window.scrollTo(0,0);
    main.querySelector('h1')?.focus({preventScroll:true});
  }
}
function resume(){
  if(!state.ready){introStep=0;show('intro');return;}
  if(state.completed===12){summitHint='';show('summit');return;}
  visit(state.completed);
}
function visit(i){
  if(!Number.isInteger(i)||i<0||i>state.completed||i>12)return;
  if(!state.ready){introStep=0;show('intro');return;}
  if(i===12){summitHint='';show('summit');return;}
  suspendedPage=null;current=i;replay=i<state.completed;
  chapter=replay?freshDraft():{...state.draft};
  if(i>=state.visited){state.visited=i+1;save();}
  islandHint='';
  show('island');
}
function updateIsland(focus){
  const u=islands[current];
  document.querySelector('.steps').outerHTML=steps();
  document.querySelector('#islandContent').innerHTML=islandBody(u);
  voyageAudio.setScene(chapter.stage===0?'gate':'island');
  if(chapter.stage===3&&chapter.work.reveal&&!chapter.work.done){
    const k=correctChoice(puzzleFor(u,chapter.puzzle),chapter.work.step);
    document.querySelectorAll('#islandContent [data-pick="'+k+'"]').forEach(b=>b.classList.add('reveal'));
    for(const sel of ['.fill-marker','.pick-tag'])document.querySelectorAll('#islandContent '+sel)[k]?.classList.add('reveal');
  }
  if(focus)document.querySelector(focus)?.focus({preventScroll:true});
}
function stage(value,target){
  stopReading();
  chapter.stage=value;islandHint='';
  updateChapter();updateIsland(target);
}
function pickPuzzle(i){
  if(chapter.stage!==3||chapter.work.done)return;
  const q=puzzleFor(islands[current],chapter.puzzle),work=chapter.work;
  if(q.type==='connect'&&i<work.step)return;
  if(i!==correctChoice(q,work.step)){
    // 答錯不扣分也不卡關：把正確答案閃亮，點它就能繼續
    work.mistakes++;
    voyageAudio.answer('wrong');
    work.reveal=true;
    work.hints=Math.min(2,Math.max(work.hints,work.mistakes));
    islandHint='沒關係，這題有點難！閃閃發光的就是答案，點它就對了。';
    updateChapter();
    updateIsland('[data-pick="'+correctChoice(q,work.step)+'"]');
    announce(islandHint);
    return;
  }
  work.step++;
  work.reveal=false;
  voyageAudio.answer(work.step===goal(q)?'solved':'right',work.step-1);
  if(work.step===goal(q)){
    work.done=true;
    work.rating=3-Math.max(work.hints,Math.min(2,work.mistakes));
    const scores=state.ratings[current];
    scores[chapter.puzzle]=Math.max(scores[chapter.puzzle],work.rating);
    const stats=state.stats[current];
    stats.total++;
    if(work.mistakes===0)stats.right++;
    updateChapter();save();
    updateIsland('#nextPuzzle');
    announce('你認識了！'+q.explain);
    return;
  }
  islandHint=q.type==='connect'?'已點亮 '+work.step+' 顆星。':'放置正確，繼續下一個位置。';
  updateChapter();
  updateIsland(q.type==='connect'?'[data-pick="'+work.step+'"]':'#puzzle h2');
}
function giveHint(){
  if(chapter.stage!==3||chapter.work.done)return;
  chapter.work.hints=Math.min(2,chapter.work.hints+1);
  islandHint=hintFor(puzzleFor(islands[current],chapter.puzzle),chapter.work,chapter.work.hints);
  updateChapter();updateIsland('#puzzleHint');announce(islandHint);
}
function nextPuzzle(){
  if(!chapter.work.done)return;
  if(chapter.puzzle===2){
    stage(4,'.reward h2');announce('三個小遊戲都玩完了，可以領取星光。');
    playStarSound(true);
    if(!state.audio)notice('想聽過關音效，請點右上角的「⚙ 設定」開啟聲音。');
    return;
  }
  chapter.puzzle++;chapter.work=freshWork();
  stage(3,'#puzzle h2');
}
function finishTravel(){
  transit=null;
  visit(state.completed);
}
function claim(){
  if(replay){show('sanctuary');return;}
  if(chapter.stage!==4||current!==state.completed)return;
  state.completed++;
  state.draft=freshDraft();
  save();
  announce('已獲得'+islands[current].name+'徽章及'+islands[current].token+'，已點燃 '+state.completed+' / 12 道星火。');
  transit=null;igniting=true;
  show('home');voyageAudio.answer('solved',state.completed-1);
}
function placeStar(i){
  if(state.completed!==12||state.restored===12)return;
  if(i!==state.restored){
    voyageAudio.answer('wrong');
    const prev=state.restored?islands[state.restored-1].name:null;
    summitHint='找找看，一閃一閃發光的那一個！';
    document.querySelector('#summitFeedback').textContent=summitHint;return;
  }
  state.restored++;
  save();summitHint='';
  const complete=state.restored===12;
  voyageAudio.answer(complete?'solved':'right',state.restored-1);
  render(complete);
  if(complete)announce('夜空已經復原。星空旅人證書已解鎖。');
  else main.querySelector('[data-finale]:enabled')?.focus({preventScroll:true});
}
const sidePages=new Set(['sky','compass','journal','report','notes','guide','teacher']);
function navigate(dest){
  if(dest==='notes'||!['home','sanctuary',...sidePages].includes(dest))return;
  if(sidePages.has(dest)&&['intro','island','summit'].includes(page))suspendedPage=page;
  else if(!sidePages.has(dest))suspendedPage=null;
  transit=null;show(dest);
}
function reviewIsland(i){
  if(!canReadIsland(i))return;
  if(['intro','island','summit'].includes(page))suspendedPage=page;
  notedIsland=i;show('notes');
}
function returnVoyage(){
  const destination=suspendedPage;
  suspendedPage=null;
  if(destination){show(destination);return;}
  if(state.ready)resume();
  else show('sanctuary');
}
const sceneActions={
  begin(){introStep=0;show('intro');},
  resume,
  returnVoyage,
  forward(){introStep=Math.min(introStep+1,3);show('intro');},
  skip(){introStep=3;show('intro');},
  backIntro(){introStep=Math.max(introStep-1,0);show('intro');},
  launch(){state.ready=true;state.name=name();save();show('sanctuary');},
  meet(){stage(1,'#islandContent h2');},
  prevLine(){stopReading();chapter.line=Math.max(0,chapter.line-1);updateChapter();updateIsland('.line-dialogue blockquote');},
  nextLine(){stopReading();chapter.line=Math.min(chapter.line+1,islands[current].dialogue.length-1);updateChapter();updateIsland('.line-dialogue blockquote');},
  learn(){stage(2,'#islandContent h2');},
  puzzles(){stage(3,'#puzzle h2');},
  review(){stage(2,'#islandContent h2');},
  reviewStory(){chapter.line=0;stage(1,'#islandContent h2');},
  puzzleHint:giveHint,
  nextPuzzle,
  claim,
  skipClimb:finishTravel,
  // 換上一份新的節點，動畫就會從頭播放
  replayStars(){
    const board=document.querySelector('.reveal-board');
    board?.replaceWith(board.cloneNode(true));
    playStarSound(false);
    if(!state.audio)notice('想聽音效，請點右上角的「⚙ 設定」開啟聲音。');
  },
  summitClue(){
    summitHint='下一道星光是'+islands[state.restored].name+'。';
    document.querySelector('#summitFeedback').textContent=summitHint;
  },
  fontSetting(){state.font=(state.font+1)%fonts.length;updateControls();save();},
  audioSetting(){state.audio=!state.audio;updateControls();save();voyageAudio.setEnabled(state.audio,true);},
  requestReset(){beginReset(document.querySelector('#requestReset'));},
  cancelReset:closeReset,
  nextReset(){if(resetStep===1){resetStep=2;resetDialog();}},
  confirmReset:restartVoyage,
  print(){if(state.restored===12)window.print();}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.nav){navigate(d.nav);return;}
  if(d.read){say(d.read);return;}
  if(d.avatar!==undefined){
    state.avatar=Number(d.avatar);save();
    document.querySelectorAll('[data-avatar]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));return;
  }
  if(d.island!==undefined){visit(Number(d.island));return;}
  if(d.review!==undefined){reviewIsland(Number(d.review));return;}
  if(d.practice!==undefined){
    const i=Number(d.practice);
    if(i>=0&&i<state.completed){
      visit(i);stage(3,'#puzzle h2');
    }
    return;
  }
  if(d.pick!==undefined){pickPuzzle(Number(d.pick));return;}
  if(d.finale!==undefined){placeStar(Number(d.finale));return;}
  if(Object.hasOwn(sceneActions,b.id))sceneActions[b.id]();
});
main.addEventListener('input',e=>{
  if(e.target.id==='travelerName'){state.name=e.target.value;save();}
});
document.querySelector('#resetDialog').addEventListener('cancel',e=>{e.preventDefault();closeReset();});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#audioSetting'))voyageAudio.wake();},{passive:true});
document.addEventListener('keydown',e=>{if(e.target.id!=='audioSetting')voyageAudio.wake();});
document.addEventListener('visibilitychange',()=>voyageAudio.visibility());
updateControls();
voyageAudio.setEnabled(state.audio);
render();
