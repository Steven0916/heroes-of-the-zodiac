/* 季節星象關卡：冬季大三角、春季大三角、夏季大三角、秋季四邊形。
   每過三座宮殿解鎖一關：認識 → 連星星 → 小測驗 → 拿到季節徽章。
   星等、距離是依常見天文資料整理的約略值。 */
(()=>{
const R=Math.PI/180;
const LEVELS=[
  {key:'winter',name:'冬季大三角',season:'冬季',need:3,after:'牡羊座、金牛座、雙子座',shape:'三角形',
   tip:'冬天的夜晚，先找到獵戶座腰帶上三顆排成一列的星，再往左上找橘紅色的參宿四。它和全天最亮的天狼星、小犬座的南河三，連成一個大三角形。',
   stars:[
     {n:'參宿四',en:'Betelgeuse',con:'獵戶座',mag:'約 0.5 等（亮度會變）',ly:'約 550～700 光年',ra:88.79,dec:7.41,color:'#ffb27a'},
     {n:'天狼星',en:'Sirius',con:'大犬座',mag:'−1.5 等',ly:'約 8.6 光年',ra:101.29,dec:-16.72,color:'#cfe3ff'},
     {n:'南河三',en:'Procyon',con:'小犬座',mag:'0.3 等',ly:'約 11.5 光年',ra:114.83,dec:5.22,color:'#fff4d6'}],
   brightest:1,
   asks:[
     {q:'要找冬季大三角，可以先找哪個星座當路標？它有三顆星排成一列，像一條腰帶。',a:'獵戶座',w:['北斗七星','天蠍座'],why:'獵戶座的腰帶很好認，參宿四就在它的左上方。'}],
   fact:'天狼星是整片夜空裡最亮的一顆恆星，而且離我們只有約 8.6 光年，是離我們最近的亮星之一。'},
  {key:'spring',name:'春季大三角',season:'春季',need:6,after:'巨蟹座、獅子座、處女座',shape:'三角形',
   tip:'春天先找到北斗七星，順著斗柄的弧線往下滑，會遇到橘色的大角星，再往下就是角宿一。它們和獅子尾巴的五帝座一，連成春季大三角。',
   stars:[
     {n:'大角星',en:'Arcturus',con:'牧夫座',mag:'約 0 等',ly:'約 37 光年',ra:213.92,dec:19.18,color:'#ffc98f'},
     {n:'角宿一',en:'Spica',con:'處女座',mag:'約 1.0 等',ly:'約 250 光年',ra:201.3,dec:-11.16,color:'#cfe0ff'},
     {n:'五帝座一',en:'Denebola',con:'獅子座',mag:'約 2.1 等',ly:'約 36 光年',ra:177.26,dec:14.57,color:'#f4f6ff'}],
   brightest:0,
   asks:[
     {q:'要找春季大三角，要順著哪個星群的「斗柄」弧線往下滑？',a:'北斗七星',w:['獵戶座的腰帶','天琴座'],why:'順著北斗七星斗柄的弧線，會先遇到大角星，再遇到角宿一，這句口訣叫「沿著斗柄畫弧線」。'}],
   fact:'大角星是橘色的，在三顆星裡最亮，它也是整個北半球夜空裡最亮的幾顆星之一。'},
  {key:'summer',name:'夏季大三角',season:'夏季',need:9,after:'天秤座、天蠍座、射手座',shape:'三角形',
   tip:'夏天抬頭，找最亮的織女星，旁邊是牛郎星和天津四。織女和牛郎的中間，有一條淡淡的光帶，那就是銀河。',
   stars:[
     {n:'織女星',en:'Vega',con:'天琴座',mag:'約 0 等',ly:'約 25 光年',ra:279.23,dec:38.78,color:'#d8e6ff'},
     {n:'牛郎星',en:'Altair',con:'天鷹座',mag:'約 0.8 等',ly:'約 17 光年',ra:297.7,dec:8.87,color:'#f1f5ff'},
     {n:'天津四',en:'Deneb',con:'天鵝座',mag:'約 1.3 等',ly:'約 1400～2600 光年（各家估計不同）',ra:310.36,dec:45.28,color:'#f4f8ff'}],
   brightest:0,
   asks:[
     {q:'夏季大三角裡，織女星和牛郎星的中間，有一條淡淡的光帶，那是什麼？',a:'銀河',w:['雲','飛機的尾跡'],why:'銀河是由非常多遙遠的星星組成的，我們看到的是銀河系的盤面。'}],
   fact:'天津四離我們非常遠，卻還是能用肉眼看到，表示它本身其實亮得驚人。'},
  {key:'autumn',name:'秋季四邊形',season:'秋季',need:12,after:'摩羯座、水瓶座、雙魚座',shape:'四邊形',
   tip:'秋天頭頂附近有四顆星排成大大的方形，叫「飛馬座大四邊形」。找到它，就能順著找到仙女座和雙魚座。',
   stars:[
     {n:'室宿一',en:'Markab',con:'飛馬座',mag:'約 2.5 等',ly:'約 133 光年',ra:346.19,dec:15.21,color:'#e6efff'},
     {n:'室宿二',en:'Scheat',con:'飛馬座',mag:'約 2.4 等（亮度會變）',ly:'約 196 光年',ra:345.94,dec:28.08,color:'#ffbe8a'},
     {n:'壁宿二',en:'Alpheratz',con:'仙女座',mag:'約 2.1 等',ly:'約 97 光年',ra:2.1,dec:29.09,color:'#dbe6ff'},
     {n:'壁宿一',en:'Algenib',con:'飛馬座',mag:'約 2.8 等',ly:'約 390 光年',ra:3.31,dec:15.18,color:'#d5e2ff'}],
   brightest:2,
   asks:[
     {q:'秋季四邊形的主要部分，是哪一個星座的身體？',a:'飛馬座',w:['天鵝座','獵戶座'],why:'飛馬座大四邊形是飛馬的身體。有一顆角落的星壁宿二其實屬於仙女座。'}],
   fact:'四邊形的四顆星裡，有一顆（壁宿二）其實屬於仙女座，是飛馬座和仙女座共用的一顆星。'}
];
const CONS=['獵戶座','大犬座','小犬座','牧夫座','處女座','獅子座','天琴座','天鵝座','天鷹座','飛馬座','仙女座','天蠍座'];
const STEPS=['認識','連星星','小測驗','完成'];

let level=null,step=0,tapped=0,qIndex=0,wrong=new Set(),note='';

function stateSeasons(){
  if(!Array.isArray(state.seasons))state.seasons=[false,false,false,false];
  return state.seasons;
}
const unlocked=i=>state.ready&&state.completed>=LEVELS[i].need;

// 把赤經赤緯換成圖上位置：以星群中心為準，東在左邊、北在上方
function layout(L){
  const ra0=L.stars.reduce((s,t)=>s+rel(t.ra,L.stars[0].ra),0)/L.stars.length+L.stars[0].ra;
  const dec0=L.stars.reduce((s,t)=>s+t.dec,0)/L.stars.length;
  const flat=(ra,dec)=>[-rel(ra,ra0)*Math.cos(dec0*R),-(dec-dec0)];
  const pts=L.stars.map(t=>flat(t.ra,t.dec));
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const w=Math.max(...xs)-Math.min(...xs)||1,h=Math.max(...ys)-Math.min(...ys)||1;
  const k=Math.min(300/w,200/h),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const to=([x,y])=>[200+(x-cx)*k,150+(y-cy)*k];
  const bg=skyData.stars.filter(([a,d,m])=>m<5.4).map(([a,d,m])=>{const [x,y]=to(flat(a,d));return {x,y,m};}).filter(s=>s.x>6&&s.x<394&&s.y>6&&s.y<294);
  return {pos:pts.map(to),bg};
}
function rel(a,b){let d=a-b;while(d>180)d-=360;while(d<-180)d+=360;return d;}

function diagram(L,{names,hidden,linesUpTo}){
  const {pos,bg}=layout(L),n=L.stars.length;
  let svg='<svg class="season-chart" viewBox="0 0 400 300" role="img" aria-label="'+L.name+'的星圖">';
  svg+='<rect width="400" height="300" rx="14" fill="#0a1228"/>';
  svg+=bg.map(s=>'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="'+Math.max(.5,(5.6-s.m)*.45).toFixed(2)+'" fill="#cfd9f2" opacity="'+(s.m<3.5?.85:.5)+'"/>').join('');
  for(let i=0;i<linesUpTo;i++){
    const a=pos[i],b=pos[(i+1)%n];
    svg+='<line class="season-line" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
  }
  L.stars.forEach((t,i)=>{
    const [x,y]=pos[i],lit=!hidden||i<tapped;
    svg+='<g class="season-star'+(hidden&&i===tapped?' next':'')+(lit?' lit':'')+'"'+(hidden?' data-star="'+i+'" tabindex="0" role="button" aria-label="第 '+(i+1)+' 顆星"':'')+'>';
    svg+='<circle class="hit" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="26" fill="transparent"/>';
    svg+='<circle class="halo" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="15" fill="'+t.color+'" opacity=".22"/>';
    svg+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="6.2" fill="'+t.color+'"/>';
    if(hidden)svg+='<text class="num" x="'+(x+11).toFixed(1)+'" y="'+(y-9).toFixed(1)+'">'+(i+1)+'</text>';
    if(names)svg+='<text class="nm" x="'+x.toFixed(1)+'" y="'+(y+(y>200?-14:23)).toFixed(1)+'" text-anchor="middle">'+t.n+'</text>';
    svg+='</g>';
  });
  return svg+'</svg>';
}

function stepper(){
  return '<ol class="steps season-steps" aria-label="關卡流程">'+STEPS.map((s,i)=>'<li class="'+(i===step?'here':i<step?'passed':'')+'"'+(i===step?' aria-current="step"':'')+'>'+(i+1)+' '+s+'</li>').join('')+'</ol>';
}
function facts(L){
  return '<dl class="learn-facts season-facts">'+L.stars.map(t=>'<div><dt>'+t.n+'（<span lang="en">'+t.en+'</span>）</dt><dd>屬於'+t.con+'，亮度'+t.mag+'，距離'+t.ly+'。</dd></div>').join('')+'</dl>';
}
function listView(){
  const done=stateSeasons();
  const cards=LEVELS.map((L,i)=>{
    const ok=unlocked(i),left=Math.max(0,L.need-state.completed);
    return '<article class="panel season-card'+(ok?'':' locked')+(done[i]?' done':'')+'"><p class="eyebrow">'+L.season+'星象</p><h2>'+L.name+'</h2>'+
      '<p class="sub">'+L.tip.split('。')[0]+'。</p>'+
      (ok?'<div class="actions"><button type="button" class="btn '+(done[i]?'':'gold')+'" data-season-start="'+i+'">'+(done[i]?'再玩一次':'開始關卡')+'</button></div>':'<p class="season-lock">通過'+L.after+'後解鎖（還差 '+left+' 座宮殿）</p>')+
      (done[i]?'<p class="season-badge">✦ 已拿到「'+L.name+'」徽章</p>':'')+'</article>';
  }).join('');
  const total=done.filter(Boolean).length;
  return heading('季節星象','季節大三角與秋季四邊形','每通過三座宮殿，就解鎖一個季節星象關卡。已完成 '+total+' / 4。')+
    '<div class="actions page-back">'+button('returnVoyage','回到冒險','quiet')+'</div>'+
    '<div class="season-grid">'+cards+'</div>';
}
function levelView(){
  const L=LEVELS[level];
  let body='';
  if(step===0){
    body='<div class="island-grid"><section class="panel"><p class="eyebrow">認識星群</p><h2 tabindex="-1">'+L.name+'</h2>'+diagram(L,{names:true,hidden:false,linesUpTo:L.stars.length})+
      '<p class="sub">圖上是依真實位置畫的，北方在上、東方在左。</p></section>'+
      '<section class="panel"><p class="eyebrow">怎麼找</p><p>'+L.tip+'</p>'+facts(L)+'<p class="sub">'+L.fact+'</p><div class="actions">'+button('seasonNext','開始連星星','gold')+read(L.name+'。'+L.tip)+'</div></section></div>';
  }else if(step===1){
    const finished=tapped>=L.stars.length;
    body='<div class="island-grid"><section class="panel"><p class="eyebrow">連星星 · '+L.name+'</p><h2 tabindex="-1">'+(finished?'連好了！':'依數字順序點星星')+'</h2>'+
      diagram(L,{names:finished,hidden:!finished,linesUpTo:finished?L.stars.length:Math.max(0,tapped-1)})+
      '<p class="sub season-note" role="status" aria-live="polite">'+(finished?L.name+'是一個'+L.shape+'，最後一條線把第 '+L.stars.length+' 顆星連回第 1 顆星。':(note||'請從 1 號星開始，一顆一顆往下點。'))+'</p>'+
      '<div class="actions">'+(finished?button('seasonNext','去做小測驗','gold'):'')+'</div></section>'+
      '<aside class="panel"><div class="guide-owl">'+owl()+'<div><h3>雅典娜的貓頭鷹</h3><p class="sub">'+L.tip.split('。')[0]+'。</p></div></div></aside></div>';
  }else if(step===2){
    const qs=questions(L),q=qs[qIndex];
    body='<div class="island-grid"><section class="panel"><p class="eyebrow">小測驗 · 第 '+(qIndex+1)+' / '+qs.length+' 題</p><h2 tabindex="-1">'+q.q+'</h2>'+
      '<div class="choices season-choices" role="group" aria-label="選項">'+q.options.map((o,i)=>'<button type="button" class="btn choice'+(wrong.has(i)?' wrong':'')+'" data-season-pick="'+i+'"'+(wrong.has(i)?' disabled':'')+'>'+String.fromCharCode(65+i)+' '+o+'</button>').join('')+'</div>'+
      '<p class="sub season-note" role="status" aria-live="polite">'+(note||'選一個你覺得正確的答案。答錯可以再選。')+'</p></section>'+
      '<aside class="panel">'+diagram(L,{names:false,hidden:false,linesUpTo:L.stars.length})+'</aside></div>';
  }else{
    body='<section class="panel reward season-reward"><p class="eyebrow" style="justify-content:center">關卡完成</p><h2 tabindex="-1">'+L.name+'</h2>'+diagram(L,{names:true,hidden:false,linesUpTo:L.stars.length})+
      '<p>獲得「'+L.name+'」徽章。'+L.fact+'</p>'+
      '<div class="actions" style="justify-content:center">'+navButton('sky','到星空看看這個星群','gold')+button('seasonBack','回到季節星象','quiet')+'</div></section>';
  }
  return heading('季節星象',L.name)+'<div class="actions page-back">'+button('seasonBack','返回季節星象','quiet')+'</div>'+stepper()+body;
}
function questions(L){
  const b=L.stars[L.brightest];
  const names=L.stars.map(s=>s.n);
  const make=(q,right,others,why)=>{
    const opts=[right,...others].slice(0,4);
    // 固定的洗牌：依關卡與題號，不會每次重畫都換位置
    const order=opts.map((o,i)=>[o,(i*7+q.length+level*3)%11]).sort((x,y)=>x[1]-y[1]||0).map(x=>x[0]);
    return {q,options:order,answer:order.indexOf(right),why};
  };
  const second=L.stars[[1,1,2,2][level]];
  const near=[...new Set(L.stars.map(s=>s.con))].filter(c=>c!==second.con);
  const conWrong=[...near,...CONS.filter(c=>c!==second.con&&!near.includes(c))].slice(0,2);
  return [
    make('這個星群裡，哪一顆星最亮？',b.n,names.filter(n=>n!==b.n).slice(0,3),b.n+'最亮，亮度'+b.mag+'。星等的數字越小越亮。'),
    ...L.asks.map(a=>make(a.q,a.a,a.w,a.why)),
    make(second.n+'屬於哪一個星座？',second.con,conWrong,second.n+'屬於'+second.con+'。')
  ];
}

let root;
function draw(){
  root=document.querySelector('#seasonRoot');
  if(!root)return;
  root.innerHTML=level===null?listView():levelView();
  const h=root.querySelector('h1,h2[tabindex]');
}
function go(newStep){step=newStep;tapped=0;qIndex=0;wrong=new Set();note='';draw();window.scrollTo(0,0);root.querySelector('h2[tabindex]')?.focus({preventScroll:true});}
function finish(){
  const done=stateSeasons();
  const first=!done[level];
  done[level]=true;save();
  step=3;draw();window.scrollTo(0,0);
  try{voyageAudio.answer('solved',0);}catch{}
  if(first&&typeof announce==='function')announce('獲得'+LEVELS[level].name+'徽章。');
}

document.addEventListener('zodiac:rendered',()=>{
  if(page==='seasons'){draw();}
  if(page==='sanctuary')banner();
  drawerLink();
});
function banner(){
  if(document.querySelector('.season-banner')||!state.ready)return;
  const host=document.querySelector('.moon-sanctuary');
  if(!host)return;
  const ready=LEVELS.findIndex((L,i)=>unlocked(i)&&!stateSeasons()[i]);
  const done=stateSeasons().filter(Boolean).length;
  const el=document.createElement('div');
  el.className='season-banner';
  el.innerHTML='<div><b>季節星象關卡</b><span>'+(ready>=0?'新的關卡解鎖了：'+LEVELS[ready].name:done===4?'四個季節星象都完成了':'每通過三座宮殿，解鎖一個季節星象')+'（'+done+' / 4）</span></div><button type="button" class="btn '+(ready>=0?'gold':'')+'" data-nav="seasons">前往</button>';
  host.append(el);
}
function drawerLink(){
  const group=document.querySelector('#drawer .drawer-group.small:last-of-type');
  if(!group||group.querySelector('[data-nav=seasons]'))return;
  const b=document.createElement('button');
  b.type='button';b.dataset.nav='seasons';b.textContent='季節星象';
  group.append(b);
}

document.addEventListener('click',e=>{
  if(page!=='seasons')return;
  const t=e.target;
  const start=t.closest('[data-season-start]');
  if(start){const i=+start.dataset.seasonStart;if(unlocked(i)){level=i;go(0);}return;}
  if(t.closest('#seasonBack')){level=null;draw();window.scrollTo(0,0);return;}
  if(t.closest('#seasonNext')){
    if(step===0)go(1);
    else if(step===1)go(2);
    return;
  }
  const star=t.closest('[data-star]');
  if(star&&step===1){
    const i=+star.dataset.star,L=LEVELS[level];
    if(i===tapped){
      tapped++;note='';
      try{voyageAudio.answer('right',Math.min(tapped,7));}catch{}
      draw();
      if(tapped>=L.stars.length)root.querySelector('.season-note')?.focus?.();
    }else if(i>tapped){note='這是第 '+(i+1)+' 顆星。請先點第 '+(tapped+1)+' 顆星。';draw();}
    return;
  }
  const pick=t.closest('[data-season-pick]');
  if(pick&&step===2){
    const L=LEVELS[level],q=questions(L)[qIndex],i=+pick.dataset.seasonPick;
    if(i===q.answer){
      note='';wrong=new Set();
      try{voyageAudio.answer('right',qIndex);}catch{}
      if(qIndex+1>=questions(L).length){finish();}
      else{qIndex++;draw();window.scrollTo(0,0);}
    }else{
      wrong.add(i);note='再想想看。'+(wrong.size>=2?'提示：'+q.why:'');
      try{voyageAudio.answer('wrong',0);}catch{}
      draw();
    }
  }
});
document.addEventListener('keydown',e=>{
  if(page==='seasons'&&(e.key==='Enter'||e.key===' ')&&e.target.closest?.('[data-star]')){e.preventDefault();e.target.closest('[data-star]').dispatchEvent(new MouseEvent('click',{bubbles:true}));}
});
// 從別的頁面進來時回到列表
document.addEventListener('zodiac:rendered',()=>{if(page!=='seasons'){level=null;step=0;}});
window.seasonLevels=LEVELS;
})();
