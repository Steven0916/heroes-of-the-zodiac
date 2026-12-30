/* 季節星象關卡：冬季大三角、春季大三角、夏季大三角、秋季四邊形。
   比照十二宮：抵達 → 聽故事 → 認星星 → 星圖挑戰（三關）→ 拿星光。
   每過三座宮殿解鎖一關；每顆星都標出它屬於哪個星座。
   星等、距離是依常見天文資料整理的約略值。 */
(()=>{
const R=Math.PI/180;
const LEVELS=[
  {key:'winter',atmos:['#0a1730','#1f4f7a','#bfe3ff',30,20],name:'冬季大三角',season:'冬季',need:3,after:'牡羊座、金牛座、雙子座',shape:'三角形',tone:'#9fc8ff',
   tip:'冬天的夜晚，先找到獵戶座腰帶上三顆排成一列的星，再往左上找橘紅色的參宿四。它和全天最亮的天狼星、小犬座的南河三，連成一個大三角形。',
   stars:[
     {n:'參宿四',m:0.5,en:'Betelgeuse',con:'獵戶座',mag:'約 0.5 等（亮度會變）',ly:'約 550～700 光年',ra:88.79,dec:7.41,color:'#ffb27a'},
     {n:'天狼星',m:-1.46,en:'Sirius',con:'大犬座',mag:'−1.5 等',ly:'約 8.6 光年',ra:101.29,dec:-16.72,color:'#cfe3ff'},
     {n:'南河三',m:0.34,en:'Procyon',con:'小犬座',mag:'0.3 等',ly:'約 11.5 光年',ra:114.83,dec:5.22,color:'#fff4d6'}],
   brightest:1,
   story:['我是雅典娜的貓頭鷹。冬天的夜晚，天空最熱鬧，因為獵人奧利安帶著他的兩隻獵犬來了。',
     '獵人奧利安就是獵戶座。他的腰帶上有三顆排成一列的星，很容易找。',
     '他的左肩是橘紅色的參宿四，那是一顆又大又紅的星。',
     '跟在後面的大獵犬是大犬座，最亮的星是天狼星，也是全夜空最亮的恆星。',
     '小獵犬是小犬座，最亮的星是南河三。',
     '把參宿四、天狼星、南河三連起來，就是冬季大三角。三顆星屬於三個不同的星座。'],
   takeaway:'冬季大三角由三個星座的亮星組成：獵戶座的參宿四、大犬座的天狼星、小犬座的南河三。',
   asks:[{q:'要找冬季大三角，可以先找哪個星座當路標？它有三顆星排成一列，像一條腰帶。',a:'獵戶座',w:['北斗七星','天蠍座'],why:'獵戶座的腰帶很好認，參宿四就在它的左上方。'}],
   fact:'天狼星是整片夜空裡最亮的一顆恆星，而且離我們只有約 8.6 光年，是離我們最近的亮星之一。'},
  {key:'spring',atmos:['#0f2316','#3d6a34','#e9f5a0',70,80],name:'春季大三角',season:'春季',need:6,after:'巨蟹座、獅子座、處女座',shape:'三角形',tone:'#aad29b',
   tip:'春天先找到北斗七星，順著斗柄的弧線往下滑，會遇到橘色的大角星，再往下就是角宿一。它們和獅子尾巴的五帝座一，連成春季大三角。',
   stars:[
     {n:'大角星',m:-0.05,en:'Arcturus',con:'牧夫座',mag:'約 0 等',ly:'約 37 光年',ra:213.92,dec:19.18,color:'#ffc98f'},
     {n:'角宿一',m:0.97,en:'Spica',con:'處女座',mag:'約 1.0 等',ly:'約 250 光年',ra:201.3,dec:-11.16,color:'#cfe0ff'},
     {n:'五帝座一',m:2.14,en:'Denebola',con:'獅子座',mag:'約 2.1 等',ly:'約 36 光年',ra:177.26,dec:14.57,color:'#f4f6ff'}],
   brightest:0,
   story:['我是雅典娜的貓頭鷹。春天的夜晚，請先找北斗七星，它像一支大勺子。',
     '沿著勺柄的弧線往下，會遇到橘色的大角星。它屬於牧夫座，傳說牧夫是趕著大熊的牧人。',
     '再往下滑，是處女座的角宿一。它是女神手中麥穗上最亮的星。',
     '旁邊獅子座的尾巴上有五帝座一。傳說這頭獅子是被赫拉克勒斯打敗的尼米亞猛獅。',
     '把大角星、角宿一、五帝座一連起來，就是春季大三角。三顆星也屬於三個不同的星座。'],
   takeaway:'春季大三角由三個星座的亮星組成：牧夫座的大角星、處女座的角宿一、獅子座的五帝座一。',
   asks:[{q:'要找春季大三角，要順著哪個星群的「斗柄」弧線往下滑？',a:'北斗七星',w:['獵戶座的腰帶','天琴座'],why:'順著北斗七星斗柄的弧線，會先遇到大角星，再遇到角宿一。'}],
   fact:'大角星是橘色的，在三顆星裡最亮，它也是整個北半球夜空裡最亮的幾顆星之一。'},
  {key:'summer',atmos:['#241a08','#7a5418','#ffd88a',50,85],name:'夏季大三角',season:'夏季',need:9,after:'天秤座、天蠍座、射手座',shape:'三角形',tone:'#ffd27a',
   tip:'夏天抬頭，找最亮的織女星，旁邊是牛郎星和天津四。織女和牛郎的中間，有一條淡淡的光帶，那就是銀河。',
   stars:[
     {n:'織女星',m:0.03,en:'Vega',con:'天琴座',mag:'約 0 等',ly:'約 25 光年',ra:279.23,dec:38.78,color:'#d8e6ff'},
     {n:'牛郎星',m:0.76,en:'Altair',con:'天鷹座',mag:'約 0.8 等',ly:'約 17 光年',ra:297.7,dec:8.87,color:'#f1f5ff'},
     {n:'天津四',m:1.25,en:'Deneb',con:'天鵝座',mag:'約 1.3 等',ly:'約 1400～2600 光年（各家估計不同）',ra:310.36,dec:45.28,color:'#f4f8ff'}],
   brightest:0,
   story:['我是雅典娜的貓頭鷹。夏天的夜晚，抬頭先找最亮的織女星，它在天琴座。',
     '天琴座的琴，是音樂家奧菲斯的豎琴。傳說他一彈琴，連野獸都會安靜下來聽。',
     '旁邊最亮的是天鷹座的牛郎星。那隻老鷹是替宙斯送雷電的神鷹。',
     '再往東邊找，是天鵝座的天津四。天鵝正沿著銀河飛行。',
     '把織女星、牛郎星、天津四連起來，就是夏季大三角，三角形中間有一條淡淡的銀河。'],
   takeaway:'夏季大三角由三個星座的亮星組成：天琴座的織女星、天鷹座的牛郎星、天鵝座的天津四。',
   asks:[{q:'夏季大三角裡，織女星和牛郎星的中間，有一條淡淡的光帶，那是什麼？',a:'銀河',w:['雲','飛機的尾跡'],why:'銀河是由非常多遙遠的星星組成的，我們看到的是銀河系的盤面。'}],
   fact:'天津四離我們非常遠，卻還是能用肉眼看到，表示它本身其實亮得驚人。'},
  {key:'autumn',atmos:['#2a1208','#7a3a1c','#ffb070',24,78],name:'秋季四邊形',season:'秋季',need:12,after:'摩羯座、水瓶座、雙魚座',shape:'四邊形',tone:'#e0a56f',
   tip:'秋天頭頂附近有四顆星排成大大的方形，叫「飛馬座大四邊形」。找到它，就能順著找到仙女座和雙魚座。',
   stars:[
     {n:'室宿一',m:2.5,en:'Markab',con:'飛馬座',mag:'約 2.5 等',ly:'約 133 光年',ra:346.19,dec:15.21,color:'#e6efff'},
     {n:'室宿二',m:2.4,en:'Scheat',con:'飛馬座',mag:'約 2.4 等（亮度會變）',ly:'約 196 光年',ra:345.94,dec:28.08,color:'#ffbe8a'},
     {n:'壁宿二',m:2.07,en:'Alpheratz',con:'仙女座',mag:'約 2.1 等',ly:'約 97 光年',ra:2.1,dec:29.09,color:'#dbe6ff'},
     {n:'壁宿一',m:2.83,en:'Algenib',con:'飛馬座',mag:'約 2.8 等',ly:'約 390 光年',ra:3.31,dec:15.18,color:'#d5e2ff'}],
   brightest:2,
   story:['我是雅典娜的貓頭鷹。秋天的夜晚，頭頂附近有一個大方塊，那是飛馬座的身體。',
     '傳說飛馬是從怪物美杜莎的血中誕生的神馬，背上有一對大翅膀。',
     '這個方塊有三個角屬於飛馬座：室宿一、室宿二和壁宿一。',
     '還有一個角是壁宿二，它其實屬於仙女座。仙女座是被英雄帕修斯救出來的公主安朵美達。',
     '所以秋季四邊形，是由飛馬座和仙女座兩個星座一起組成的。'],
   takeaway:'秋季四邊形由兩個星座組成：飛馬座的室宿一、室宿二、壁宿一，以及仙女座的壁宿二。',
   asks:[{q:'秋季四邊形的主要部分，是哪一個星座的身體？',a:'飛馬座',w:['天鵝座','獵戶座'],why:'飛馬座大四邊形是飛馬的身體。有一顆角落的星壁宿二其實屬於仙女座。'}],
   fact:'四邊形的四顆星裡，有一顆（壁宿二）其實屬於仙女座，是飛馬座和仙女座共用的一顆星。'}
];
const CONS=['獵戶座','大犬座','小犬座','牧夫座','處女座','獅子座','天琴座','天鵝座','天鷹座','飛馬座','仙女座','天蠍座'];
const CHALLENGES=['連星星','星星屬於哪個星座','最亮的星與找法'];

let level=null,step=0,line=0,sub=0,tapped=0,pick=0,qIndex=0,wrong=new Set(),note='';

function stateSeasons(){
  if(!Array.isArray(state.seasons))state.seasons=[false,false,false,false];
  return state.seasons;
}
const unlocked=()=>true; // 獨立關卡：不需要先通過十二宮

// 把赤經赤緯換成圖上位置：以星群中心為準，東在左邊、北在上方
function layout(L){
  const ra0=L.stars.reduce((s,t)=>s+rel(t.ra,L.stars[0].ra),0)/L.stars.length+L.stars[0].ra;
  const dec0=L.stars.reduce((s,t)=>s+t.dec,0)/L.stars.length;
  const flat=(ra,dec)=>[-rel(ra,ra0)*Math.cos(dec0*R),-(dec-dec0)];
  const pts=L.stars.map(t=>flat(t.ra,t.dec));
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const w=Math.max(...xs)-Math.min(...xs)||1,h=Math.max(...ys)-Math.min(...ys)||1;
  const k=Math.min(280/w,190/h),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const to=([x,y])=>[200+(x-cx)*k,150+(y-cy)*k];
  const bg=skyData.stars.filter(([a,d,m])=>m<5.4).map(([a,d,m])=>{const [x,y]=to(flat(a,d));return {x,y,m};}).filter(s=>s.x>6&&s.x<394&&s.y>6&&s.y<294);
  return {pos:pts.map(to),bg};
}
const CONID={'獵戶座':'Ori','大犬座':'CMa','小犬座':'CMi','牧夫座':'Boo','處女座':'Vir','獅子座':'Leo','天琴座':'Lyr','天鷹座':'Aql','天鵝座':'Cyg','飛馬座':'Peg','仙女座':'And'};
// 星座連線圖：用星表裡的真實連線，標出這顆亮星的位置
function consFig(t,group){
  const fig=window.consFigs&&window.consFigs[CONID[t.con]];
  if(!fig||typeof skyData==="undefined")return '';
  const c={lines:fig};
  // 以星座中心為切點的球面投影（東在左、北在上），比直接攤平更接近真實形狀
  const raw=c.lines.flat().concat(group.map(g=>[g.ra,g.dec]));
  const a0=raw.reduce((q,p)=>q+rel(p[0],raw[0][0]),0)/raw.length+raw[0][0];
  const d0=raw.reduce((q,p)=>q+p[1],0)/raw.length;
  const sd0=Math.sin(d0*R),cd0=Math.cos(d0*R);
  const P=(ra,dec)=>{const da=rel(ra,a0)*R,d=dec*R;const cc=sd0*Math.sin(d)+cd0*Math.cos(d)*Math.cos(da);
    return [-Math.cos(d)*Math.sin(da)/cc,-(cd0*Math.sin(d)-sd0*Math.cos(d)*Math.cos(da))/cc];};
  const segs=c.lines.map(l=>l.map(([r,d])=>P(r,d)));
  const all=segs.flat().concat(group.map(g=>P(g.ra,g.dec)));
  const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const sc=Math.min(80/Math.max(x1-x0,1e-6),80/Math.max(y1-y0,1e-6));
  const ox=(100-(x1-x0)*sc)/2,oy=(100-(y1-y0)*sc)/2;
  const f=p=>[ox+(p[0]-x0)*sc,oy+(p[1]-y0)*sc];
  const fx=p=>f(p).map(v=>v.toFixed(1));
  const lines=segs.map(l=>'<polyline points="'+l.map(p=>fx(p).join(',')).join(' ')+'" fill="none" stroke="#dfb87a" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>').join('');
  // 只畫連線上的星：越亮越大
  const seen=new Set();
  const dots=segs.flat().map((p,i)=>{const q=fx(p);const k=q.join();if(seen.has(k))return '';seen.add(k);return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.1" fill="#fff4d6"/>';}).join('');
  const marks=group.map(g=>{const h=fx(P(g.ra,g.dec));return '<circle cx="'+h[0]+'" cy="'+h[1]+'" r="7.5" fill="'+g.color+'" opacity=".3"/><circle cx="'+h[0]+'" cy="'+h[1]+'" r="3.4" fill="'+g.color+'" stroke="#fff" stroke-width="1" vector-effect="non-scaling-stroke"/>';}).join('');
  return '<figure class="cons-fig"><div class="night-board compact">'+spaceDots()+'<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+dots+lines+marks+'</svg></div><figcaption><b>'+t.con+'</b><span>亮星：'+group.map(g=>g.n).join('、')+'</span></figcaption></figure>';
}
function consSet(L){
  const seen=new Set(),out=[];
  L.stars.forEach(t=>{if(!seen.has(t.con)){seen.add(t.con);out.push(consFig(t,L.stars.filter(g=>g.con===t.con)).replace('<figure class="cons-fig"','<figure class="cons-fig" style="--k:'+out.length+'"'));}});
  return '<div class="cons-set" style="--cd:'+(L.stars.length*.8+.9).toFixed(1)+'s">'+out.join('')+'</div>';
}
function rel(a,b){let d=a-b;while(d>180)d-=360;while(d<-180)d+=360;return d;}

// 和十二宮同一套星圖板：用 u.points（百分比座標）、u.edges 讓 starGlyph、chartLines、reliefReveal 都能直接使用
const uCache={};
function uOf(L){
  if(uCache[L.key])return uCache[L.key];
  const {pos}=layout(L),n=L.stars.length;
  return uCache[L.key]={i:-1,name:L.name,color:L.tone,relief:'雅典娜的貓頭鷹金幣',watch:L.tip.split('。')[0]+'。',star:L.stars[L.brightest].n,bright:L.brightest,
    points:pos.map(p=>[+(p[0]/4).toFixed(1),+(p[1]/3).toFixed(1)]),
    edges:L.stars.map((_,i)=>[i,(i+1)%n]),mags:L.stars.map(t=>t.m)};
}
// names：星名與星座；hidden：只顯示編號（連星星）；linesUpTo：畫幾條線
function diagram(L,{names,hidden,linesUpTo,reveal}){
  const U=uOf(L),n=L.stars.length;
  const lines=U.edges.slice(0,linesUpTo).map(([a,b])=>{const [x1,y1]=U.points[a],[x2,y2]=U.points[b];return '<line'+(reveal?' class="rv-line" style="--i:'+a+'"':'')+' x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#dfb87a" stroke-width="2" vector-effect="non-scaling-stroke"/>';}).join('');
  const dots=U.points.map(([x,y],i)=>{
    const lit=!hidden||i<tapped;
    if(hidden)return '<button type="button" class="point '+(i<tapped?'done':'')+(i===tapped?' season-next':'')+'" style="left:'+x+'%;top:'+y+'%;z-index:'+(n-i)+'" data-star="'+i+'" aria-label="第 '+(i+1)+' 顆星"><span aria-hidden="true">'+starGlyph(U,i)+'</span><small aria-hidden="true">'+(i+1)+'</small></button>';
    return '<span class="point" aria-hidden="true" style="left:'+x+'%;top:'+y+'%;--i:'+i+'">'+starGlyph(U,i)+'</span>';
  }).join('');
  const tags=names?U.points.map(([x,y],i)=>'<span class="season-tag'+(y>62?' up':'')+'" style="left:'+x+'%;top:'+y+'%;--i:'+i+'"><b>'+L.stars[i].n+'</b><i>'+L.stars[i].con+'</i></span>').join(''):'';
  return '<div class="night-board'+(hidden?' connect':'')+(reveal?' reveal':'')+' season-board" role="img" aria-label="'+L.name+'的星圖">'+spaceDots()+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+dots+tags+'</div>';
}

function stepper(){
  return '<ol class="steps season-steps" aria-label="關卡流程">'+labels.map((s,i)=>'<li class="'+(i===step?'here':i<step?'passed':'')+'"'+(i===step?' aria-current="step"':'')+'>'+(i+1)+' '+s+'</li>').join('')+'</ol>';
}
// 星星與星座的對照表
function table(L){
  return '<table class="season-table"><caption>每顆星屬於哪個星座</caption><thead><tr><th>星星</th><th>所屬星座</th><th>亮度</th><th>距離</th></tr></thead><tbody>'+
    L.stars.map(t=>'<tr><th scope="row">'+t.n+'<small lang="en">'+t.en+'</small></th><td><b>'+t.con+'</b></td><td>'+t.mag+'</td><td>'+t.ly+'</td></tr>').join('')+'</tbody></table>';
}
function owlArt(){
  return '<div class="artbox owl-art" role="img" aria-label="雅典娜的貓頭鷹金幣"><img src="owl-coin.svg" alt=""></div>';
}
// 卡片上的小徽記：這個星群的形狀
function emblem(L){
  const {pos}=layout(L),n=L.stars.length;
  const pts=pos.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  return '<svg class="season-emblem" viewBox="0 0 400 300" aria-hidden="true"><circle cx="200" cy="150" r="138" fill="none" stroke="'+L.tone+'" stroke-width="3" opacity=".5"/><circle cx="200" cy="150" r="124" fill="none" stroke="'+L.tone+'" stroke-width="1.5" stroke-dasharray="3 7" opacity=".6"/>'+
    '<polygon points="'+pts+'" fill="'+L.tone+'" fill-opacity=".14" stroke="'+L.tone+'" stroke-width="5" stroke-linejoin="round"/>'+
    pos.map((p,i)=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="13" fill="'+L.stars[i].color+'"/><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="24" fill="'+L.stars[i].color+'" opacity=".2"/>').join('')+'</svg>';
}
function listView(){
  const done=stateSeasons();
  const cards=LEVELS.map((L,i)=>{
    const ok=unlocked(i),left=Math.max(0,L.need-state.completed);
    return '<article class="panel season-card'+(ok?'':' locked')+(done[i]?' done':'')+'" style="--tone:'+L.tone+'">'+puzzleChart(uOf(L),L.name+'的星圖')+'<p class="eyebrow">'+L.season+'星象</p><h2>'+L.name+'</h2>'+
      '<p class="season-cons">'+L.stars.map(t=>t.n+'（'+t.con+'）').join('、')+'</p>'+
      (ok?'<div class="actions"><button type="button" class="btn '+(done[i]?'':'gold')+'" data-season-start="'+i+'">'+(done[i]?'再玩一次':'前往關卡')+'</button></div>':'<p class="season-lock">通過'+L.after+'後解鎖（還差 '+left+' 座宮殿）</p>')+
      (done[i]?'<p class="season-badge">✦ 已拿到「'+L.name+'」星光</p>':'')+'</article>';
  }).join('');
  const total=done.filter(Boolean).length;
  return heading('季節星象','四季星群關卡','四個獨立的關卡，不用先通過十二宮，想玩哪個都可以。每一關都有故事、認星星和星圖挑戰。已完成 '+total+' / 4。')+
    '<div class="season-grid">'+cards+'</div>';
}

function storyScene(L){
  const last=L.story.length-1;
  return '<div class="vn" style="--palace-tone:'+L.tone+'"><div class="vn-stage" aria-label="你和雅典娜的貓頭鷹面對面">'+
    '<div class="vn-actor player"><div class="fig"><div class="frame" role="img" aria-label="你的角色">'+potteryHero(state.avatar)+'</div><span class="drop"></span></div><p class="nametag">'+escapeHtml(name())+'</p></div>'+
    '<div class="vn-actor npc"><div class="fig">'+owlArt()+'<span class="drop"></span></div><p class="nametag">雅典娜的貓頭鷹</p></div>'+
    '<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i></div>'+
    '<section class="vn-box season-vn" role="log" aria-live="polite" tabindex="0"><p class="vn-name">雅典娜的貓頭鷹</p>'+
    '<p class="say" data-full="'+escapeHtml(L.story[line])+'">'+L.story[line]+'</p>'+
    '<div class="vn-replies">'+(line===last?button('seasonNext','我記住了！去認星星','gold'):'<p class="vn-hint">點一下對話框，繼續聽故事 ▶</p>')+'</div>'+
    '<div class="vn-tools">'+read(L.story[line])+(line===last?'':button('seasonNext','直接去認星星','quiet'))+'</div>'+
    (line===last?'<p class="sub story-note">'+L.takeaway+'</p>':'')+'</section></div>';
}
function challengeView(L){
  const head='<p class="eyebrow">星圖挑戰 '+(sub+1)+' / 3 · '+CHALLENGES[sub]+'</p>';
  const owlSide='<aside class="panel"><div class="guide-owl">'+owl()+'<div><h3>雅典娜的貓頭鷹</h3><p class="sub">答錯可以再試一次。'+L.tip.split('。')[0]+'。</p></div></div></aside>';
  if(sub===0){
    const finished=tapped>=L.stars.length;
    return '<div class="island-grid"><section class="panel">'+head+'<h2 tabindex="-1">'+(finished?'連好了':'依數字順序點星星')+'</h2>'+
      diagram(L,{names:finished,hidden:!finished,linesUpTo:finished?L.stars.length:Math.max(0,tapped-1)})+
      '<p class="sub season-note" role="status" aria-live="polite">'+(finished?L.name+'是一個'+L.shape+'，最後一條線把第 '+L.stars.length+' 顆星連回第 1 顆星。':(note||'從 1 號星開始，一顆一顆往下點。'))+'</p>'+
      '<div class="actions">'+(finished?button('seasonNext','下一個挑戰','gold'):'')+'</div></section>'+owlSide+'</div>';
  }
  const q=sub===1?matchQ(L,pick):questions(L)[qIndex];
  const count=sub===1?'第 '+(pick+1)+' / '+L.stars.length+' 顆':'第 '+(qIndex+1)+' / '+questions(L).length+' 題';
  return '<div class="island-grid"><section class="panel">'+head+'<p class="sub">'+count+'</p><h2 tabindex="-1">'+q.q+'</h2>'+
    '<div class="choices season-choices" role="group" aria-label="選項">'+q.options.map((o,i)=>'<button type="button" class="btn choice'+(wrong.has(i)?' wrong':'')+'" data-season-pick="'+i+'"'+(wrong.has(i)?' disabled':'')+'>'+String.fromCharCode(65+i)+' '+o+'</button>').join('')+'</div>'+
    '<p class="sub season-note" role="status" aria-live="polite">'+(note||'選一個你覺得正確的答案。')+'</p></section>'+
    '<aside class="panel">'+diagram(L,{names:false,hidden:false,linesUpTo:L.stars.length})+'</aside></div>';
}
function levelView(){
  const L=LEVELS[level];
  let body='';
  if(step===0){
    body='<div class="island-grid moon-chamber" style="--palace-tone:'+L.tone+'"><section class="panel gate-welcome"><figure class="palace-relief" role="img" aria-label="'+L.name+'的浮雕" style="--palace-tone:'+L.tone+'"><div class="relief-tablet season-tablet" aria-hidden="true"><img src="owl-coin.svg" alt=""></div></figure>'+
      '<p class="eyebrow">'+L.season+'星象</p><h2 class="arrival-note" tabindex="-1">抵達'+L.name+'</h2><p class="sub">雅典娜的貓頭鷹在星空下等你。</p><div class="actions">'+button('seasonNext','聽貓頭鷹說故事','gold')+'</div></section>'+
      '<aside class="panel"><div class="guide-owl">'+owl()+'<div><h3>偷偷告訴你</h3><p>'+L.tip+'</p></div></div><div class="actions">'+read(L.tip)+'</div></aside></div>';
  }else if(step===1){
    body=storyScene(L);
  }else if(step===2){
    body='<div class="island-grid"><section class="panel"><p class="eyebrow">星空小秘密</p><h2 tabindex="-1">'+L.name+'的夜空</h2>'+diagram(L,{names:true,hidden:false,linesUpTo:L.stars.length})+
      '<p class="sub">圖上是依真實位置畫的，北方在上、東方在左。每顆星的下面標出它屬於哪個星座。</p></section>'+
      '<section class="panel"><p class="eyebrow">怎麼找</p><p>'+L.tip+'</p>'+table(L)+'<p class="sub">'+L.fact+'</p><div class="actions">'+button('seasonNext','去玩星圖挑戰','gold')+read(L.name+'。'+L.tip)+'</div></section></div>';
  }else if(step===3){
    body=challengeView(L);
  }else{
    body='<section class="panel reward moon-reward season-reward" style="--palace-tone:'+L.tone+'"><p class="eyebrow" style="justify-content:center">這一關完成</p><h2 tabindex="-1">'+L.name+'的星圖揭曉</h2>'+
      diagram(L,{names:true,hidden:false,linesUpTo:L.stars.length,reveal:true})+'<div class="actions" style="justify-content:center">'+button('seasonReplay','再看一次點亮','quiet')+'</div><h3 class="cons-title">它們分別屬於這些星座</h3><p class="cons-note">金線是星座的連法，發光的是這一關的亮星。</p>'+consSet(L)+
      table(L)+
      '<p class="sub">'+L.takeaway+'</p><p class="reward-token">獲得「'+L.name+'」星光</p>'+
      '<div class="actions" style="justify-content:center">'+navButton('sky','到星空看看這個星群','gold')+button('seasonBack','回到季節星象','quiet')+'</div></section>';
  }
  return heading('季節星象',L.name)+'<div class="actions page-back">'+button('seasonBack','返回季節星象','quiet')+'</div>'+stepper()+body;
}

// 洗牌：依關卡與題號固定，不會每次重畫就換位置
function arrange(q,right,others){
  const opts=[right,...others].slice(0,4);
  const order=opts.map((o,i)=>[o,(i*7+q.length+level*3)%11]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  return {q,options:order,answer:order.indexOf(right)};
}
function matchQ(L,i){
  const t=L.stars[i];
  const near=[...new Set(L.stars.map(s=>s.con))].filter(c=>c!==t.con);
  const wrongCons=[...near,...CONS.filter(c=>c!==t.con&&!near.includes(c))].slice(0,2);
  const r=arrange(t.n+'（'+t.en+'）屬於哪一個星座？',t.con,wrongCons);
  r.why=t.n+'屬於'+t.con+'。';
  return r;
}
function questions(L){
  const b=L.stars[L.brightest];
  const r=arrange('這個星群裡，哪一顆星最亮？',b.n,L.stars.map(s=>s.n).filter(n=>n!==b.n).slice(0,3));
  r.why=b.n+'最亮，亮度'+b.mag+'。星等的數字越小越亮。';
  return [r,...L.asks.map(a=>{const x=arrange(a.q,a.a,a.w);x.why=a.why;return x;})];
}

let root;
function draw(){
  root=document.querySelector('#seasonRoot');
  if(!root)return;
  root.innerHTML=level===null?listView():levelView();
  if(level!==null&&step===1)typeIn();
  if(level!==null&&step===4)revealSound();
}
// 星星一顆顆亮起時配上音階
let rvToken=0;
function revealSound(){
  const my=++rvToken,n=LEVELS[level].stars.length;
  for(let i=0;i<n;i++)setTimeout(()=>{if(my!==rvToken||page!=='seasons'||step!==4)return;try{voyageAudio.answer('right',Math.min(i+1,7));}catch{}},i*800+300);
}
// 故事一個字一個字打出來
let typer=null,finishNow=null;
function typeIn(){
  clearInterval(typer);finishNow=null;
  const box=root.querySelector('.vn-box'),say=box?.querySelector('.say');
  if(!say||calmMotion())return;
  const npc=root.querySelector('.vn-actor.npc'),full=say.dataset.full;let i=0;
  const done=()=>{clearInterval(typer);say.textContent=full;box.classList.remove('typing');npc?.classList.remove('talking');finishNow=null;};
  finishNow=done;say.textContent='';box.classList.add('typing');npc?.classList.add('talking');
  typer=setInterval(()=>{if(!say.isConnected){clearInterval(typer);return;}say.textContent=full.slice(0,++i);if(i>=full.length)done();},38);
}
function go(newStep){
  step=newStep;line=0;sub=0;tapped=0;pick=0;qIndex=0;wrong=new Set();note='';
  if(step===4)award();
  draw();window.scrollTo(0,0);
  root.querySelector('h2[tabindex]')?.focus({preventScroll:true});
}
function award(){
  const done=stateSeasons(),first=!done[level];
  done[level]=true;save();
  try{voyageAudio.answer('solved',0);}catch{}
  if(first&&typeof announce==='function')announce('獲得'+LEVELS[level].name+'星光。');
}
function nextChallenge(){
  sub++;tapped=0;pick=0;qIndex=0;wrong=new Set();note='';
  if(sub>=3){go(4);return;}
  draw();window.scrollTo(0,0);
}
function advanceStory(){
  if(finishNow){finishNow();return;}
  const L=LEVELS[level];
  if(line<L.story.length-1){line++;draw();}
}

document.addEventListener('zodiac:rendered',()=>{
  if(page==='seasons')draw();
  else{level=null;step=0;}
  drawerLink();
});
function drawerLink(){
  const group=document.querySelector('#drawer .drawer-group.small:last-of-type');
  if(!group||group.querySelector('[data-nav=seasons]'))return;
  const b=document.createElement('button');
  b.type='button';b.dataset.nav='seasons';b.textContent='季節星象';
  group.append(b);
}

// 手指（或滑鼠）一路拖過去連星星：碰到下一顆就亮，拖錯不扣分；原本逐顆點的方式仍可用
let sdrag=null,squiet=0;
const clearRubber=()=>document.querySelectorAll('.rubber').forEach(n=>n.remove());
document.addEventListener('pointerdown',e=>{
  if(page!=='seasons'||step!==3||sub!==0||!e.target.closest?.('.season-board.connect'))return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  sdrag={id:e.pointerId,sx:e.clientX,sy:e.clientY,moved:false};
});
document.addEventListener('pointermove',e=>{
  if(!sdrag||e.pointerId!==sdrag.id)return;
  if(!sdrag.moved&&Math.hypot(e.clientX-sdrag.sx,e.clientY-sdrag.sy)<8)return;
  sdrag.moved=true;
  let board=document.querySelector('.season-board.connect');
  const L=level!==null&&LEVELS[level];
  if(!board||!L||tapped>=L.stars.length){clearRubber();return;}
  const U=uOf(L),r=board.getBoundingClientRect(),next=U.points[tapped];
  if(Math.hypot(e.clientX-r.left-next[0]/100*r.width,e.clientY-r.top-next[1]/100*r.height)<Math.max(30,r.width*.07)){
    tapped++;note='';squiet=Date.now()+400;
    try{voyageAudio.answer('right',Math.min(tapped,7));}catch{}
    draw();
    board=document.querySelector('.season-board.connect');
    if(!board||tapped>=L.stars.length){clearRubber();return;}
  }
  clearRubber();
  if(tapped>0){
    const r2=board.getBoundingClientRect(),from=U.points[tapped-1];
    const x=(e.clientX-r2.left)/r2.width*100,y=(e.clientY-r2.top)/r2.height*100;
    board.insertAdjacentHTML('beforeend','<svg class="rubber" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="'+from[0]+'" y1="'+from[1]+'" x2="'+x+'" y2="'+y+'" vector-effect="non-scaling-stroke"/></svg>');
  }
});
const sdragEnd=()=>{if(sdrag?.moved)squiet=Date.now()+350;sdrag=null;clearRubber();};
document.addEventListener('pointerup',sdragEnd);
document.addEventListener('pointercancel',sdragEnd);
document.addEventListener('click',e=>{if(Date.now()<squiet){e.stopPropagation();e.preventDefault();}},true);

document.addEventListener('click',e=>{
  if(page!=='seasons')return;
  const t=e.target;
  const start=t.closest('[data-season-start]');
  if(start){const i=+start.dataset.seasonStart;if(unlocked(i)){level=i;go(0);}return;}
  if(t.closest('#seasonReplay')){const y=window.scrollY;draw();window.scrollTo(0,y);return;}
  if(t.closest('#seasonBack')){level=null;draw();window.scrollTo(0,0);return;}
  if(t.closest('#seasonNext')){
    if(step===0||step===2)go(step+1);
    else if(step===1)go(2);
    else if(step===3)nextChallenge();
    return;
  }
  if(step===1&&t.closest('.vn-box')&&!t.closest('button')){advanceStory();return;}
  const star=t.closest('[data-star]');
  if(star&&step===3&&sub===0){
    const i=+star.dataset.star,L=LEVELS[level];
    if(i===tapped){
      tapped++;note='';
      try{voyageAudio.answer('right',Math.min(tapped,7));}catch{}
      draw();
    }else if(i>tapped){note='這是第 '+(i+1)+' 顆星。請先點第 '+(tapped+1)+' 顆星。';draw();}
    return;
  }
  const choice=t.closest('[data-season-pick]');
  if(choice&&step===3&&sub>0){
    const L=LEVELS[level],i=+choice.dataset.seasonPick;
    const q=sub===1?matchQ(L,pick):questions(L)[qIndex];
    if(i===q.answer){
      note='';wrong=new Set();
      try{voyageAudio.answer('right',0);}catch{}
      if(sub===1){pick++;if(pick>=L.stars.length){nextChallenge();return;}}
      else{qIndex++;if(qIndex>=questions(L).length){nextChallenge();return;}}
      draw();
    }else{
      wrong.add(i);note='再想想看。'+(wrong.size>=2?'提示：'+q.why:'');
      try{voyageAudio.answer('wrong',0);}catch{}
      draw();
    }
  }
});
document.addEventListener('keydown',e=>{
  if(page!=='seasons')return;
  if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('[data-star]')){e.preventDefault();e.target.closest('[data-star]').dispatchEvent(new MouseEvent('click',{bubbles:true}));}
  else if((e.key==='Enter'||e.key===' ')&&step===1&&e.target.classList?.contains('vn-box')){e.preventDefault();advanceStory();}
});
window.seasonLevels=LEVELS;
window.seasonAtmos=()=>page==='seasons'&&level!==null?LEVELS[level].atmos:null;
})();
