/* 季節星象關卡：冬季大三角、春季大三角、夏季大三角、秋季四邊形。
   比照十二宮：抵達 → 聽故事 → 認星星 → 星圖挑戰（三關）→ 拿星光。
   每過三座宮殿解鎖一關；每顆星都標出它屬於哪個星座。
   星等、距離是依常見天文資料整理的約略值。 */
(()=>{
const R=Math.PI/180;
const LEVELS=[
  {key:'winter',name:'冬季大三角',season:'冬季',need:3,after:'牡羊座、金牛座、雙子座',shape:'三角形',tone:'#9fc8ff',
   tip:'冬天的夜晚，先找到獵戶座腰帶上三顆排成一列的星，再往左上找橘紅色的參宿四。它和全天最亮的天狼星、小犬座的南河三，連成一個大三角形。',
   stars:[
     {n:'參宿四',en:'Betelgeuse',con:'獵戶座',mag:'約 0.5 等（亮度會變）',ly:'約 550～700 光年',ra:88.79,dec:7.41,color:'#ffb27a'},
     {n:'天狼星',en:'Sirius',con:'大犬座',mag:'−1.5 等',ly:'約 8.6 光年',ra:101.29,dec:-16.72,color:'#cfe3ff'},
     {n:'南河三',en:'Procyon',con:'小犬座',mag:'0.3 等',ly:'約 11.5 光年',ra:114.83,dec:5.22,color:'#fff4d6'}],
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
  {key:'spring',name:'春季大三角',season:'春季',need:6,after:'巨蟹座、獅子座、處女座',shape:'三角形',tone:'#aad29b',
   tip:'春天先找到北斗七星，順著斗柄的弧線往下滑，會遇到橘色的大角星，再往下就是角宿一。它們和獅子尾巴的五帝座一，連成春季大三角。',
   stars:[
     {n:'大角星',en:'Arcturus',con:'牧夫座',mag:'約 0 等',ly:'約 37 光年',ra:213.92,dec:19.18,color:'#ffc98f'},
     {n:'角宿一',en:'Spica',con:'處女座',mag:'約 1.0 等',ly:'約 250 光年',ra:201.3,dec:-11.16,color:'#cfe0ff'},
     {n:'五帝座一',en:'Denebola',con:'獅子座',mag:'約 2.1 等',ly:'約 36 光年',ra:177.26,dec:14.57,color:'#f4f6ff'}],
   brightest:0,
   story:['我是雅典娜的貓頭鷹。春天的夜晚，請先找北斗七星，它像一支大勺子。',
     '沿著勺柄的弧線往下，會遇到橘色的大角星。它屬於牧夫座，傳說牧夫是趕著大熊的牧人。',
     '再往下滑，是處女座的角宿一。它是女神手中麥穗上最亮的星。',
     '旁邊獅子座的尾巴上有五帝座一。傳說這頭獅子是被赫拉克勒斯打敗的尼米亞猛獅。',
     '把大角星、角宿一、五帝座一連起來，就是春季大三角。三顆星也屬於三個不同的星座。'],
   takeaway:'春季大三角由三個星座的亮星組成：牧夫座的大角星、處女座的角宿一、獅子座的五帝座一。',
   asks:[{q:'要找春季大三角，要順著哪個星群的「斗柄」弧線往下滑？',a:'北斗七星',w:['獵戶座的腰帶','天琴座'],why:'順著北斗七星斗柄的弧線，會先遇到大角星，再遇到角宿一。'}],
   fact:'大角星是橘色的，在三顆星裡最亮，它也是整個北半球夜空裡最亮的幾顆星之一。'},
  {key:'summer',name:'夏季大三角',season:'夏季',need:9,after:'天秤座、天蠍座、射手座',shape:'三角形',tone:'#ffd27a',
   tip:'夏天抬頭，找最亮的織女星，旁邊是牛郎星和天津四。織女和牛郎的中間，有一條淡淡的光帶，那就是銀河。',
   stars:[
     {n:'織女星',en:'Vega',con:'天琴座',mag:'約 0 等',ly:'約 25 光年',ra:279.23,dec:38.78,color:'#d8e6ff'},
     {n:'牛郎星',en:'Altair',con:'天鷹座',mag:'約 0.8 等',ly:'約 17 光年',ra:297.7,dec:8.87,color:'#f1f5ff'},
     {n:'天津四',en:'Deneb',con:'天鵝座',mag:'約 1.3 等',ly:'約 1400～2600 光年（各家估計不同）',ra:310.36,dec:45.28,color:'#f4f8ff'}],
   brightest:0,
   story:['我是雅典娜的貓頭鷹。夏天的夜晚，抬頭先找最亮的織女星，它在天琴座。',
     '天琴座的琴，是音樂家奧菲斯的豎琴。傳說他一彈琴，連野獸都會安靜下來聽。',
     '旁邊最亮的是天鷹座的牛郎星。那隻老鷹是替宙斯送雷電的神鷹。',
     '再往東邊找，是天鵝座的天津四。天鵝正沿著銀河飛行。',
     '把織女星、牛郎星、天津四連起來，就是夏季大三角，三角形中間有一條淡淡的銀河。'],
   takeaway:'夏季大三角由三個星座的亮星組成：天琴座的織女星、天鷹座的牛郎星、天鵝座的天津四。',
   asks:[{q:'夏季大三角裡，織女星和牛郎星的中間，有一條淡淡的光帶，那是什麼？',a:'銀河',w:['雲','飛機的尾跡'],why:'銀河是由非常多遙遠的星星組成的，我們看到的是銀河系的盤面。'}],
   fact:'天津四離我們非常遠，卻還是能用肉眼看到，表示它本身其實亮得驚人。'},
  {key:'autumn',name:'秋季四邊形',season:'秋季',need:12,after:'摩羯座、水瓶座、雙魚座',shape:'四邊形',tone:'#e0a56f',
   tip:'秋天頭頂附近有四顆星排成大大的方形，叫「飛馬座大四邊形」。找到它，就能順著找到仙女座和雙魚座。',
   stars:[
     {n:'室宿一',en:'Markab',con:'飛馬座',mag:'約 2.5 等',ly:'約 133 光年',ra:346.19,dec:15.21,color:'#e6efff'},
     {n:'室宿二',en:'Scheat',con:'飛馬座',mag:'約 2.4 等（亮度會變）',ly:'約 196 光年',ra:345.94,dec:28.08,color:'#ffbe8a'},
     {n:'壁宿二',en:'Alpheratz',con:'仙女座',mag:'約 2.1 等',ly:'約 97 光年',ra:2.1,dec:29.09,color:'#dbe6ff'},
     {n:'壁宿一',en:'Algenib',con:'飛馬座',mag:'約 2.8 等',ly:'約 390 光年',ra:3.31,dec:15.18,color:'#d5e2ff'}],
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
const unlocked=i=>state.ready&&state.completed>=LEVELS[i].need;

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
function rel(a,b){let d=a-b;while(d>180)d-=360;while(d<-180)d+=360;return d;}

// names：顯示星名與星座；hidden：只顯示數字（連星星用）；lit：哪幾顆已點亮；linesUpTo：畫幾條線
function diagram(L,{names,hidden,linesUpTo,delay=false}){
  const {pos,bg}=layout(L),n=L.stars.length;
  let svg='<svg class="season-chart" style="--tone:'+L.tone+'" viewBox="0 0 400 300" role="img" aria-label="'+L.name+'的星圖">';
  svg+='<defs><radialGradient id="sk'+L.key+'" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#14224a"/><stop offset="1" stop-color="#070d20"/></radialGradient>'+
    '<filter id="gl'+L.key+'" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>';
  svg+='<rect width="400" height="300" rx="14" fill="url(#sk'+L.key+')"/>';
  // 同心圈與十字，像古代星盤
  svg+='<g class="season-grid" fill="none" stroke="'+L.tone+'" opacity=".16"><circle cx="200" cy="150" r="70"/><circle cx="200" cy="150" r="125"/><path d="M200 12V288M12 150H388"/></g>';
  svg+='<text class="dir" x="200" y="26" text-anchor="middle">北</text><text class="dir" x="18" y="154" text-anchor="middle">東</text><text class="dir" x="382" y="154" text-anchor="middle">西</text><text class="dir" x="200" y="288" text-anchor="middle">南</text>';
  svg+='<path class="corner" d="M8 26V8H26M374 8H392V26M392 274V292H374M26 292H8V274" fill="none"/>';
  svg+=bg.map(s=>'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="'+Math.max(.5,(5.6-s.m)*.45).toFixed(2)+'" fill="#cfd9f2" opacity="'+(s.m<3.5?.85:.5)+'"/>').join('');
  if(linesUpTo>=n){
    svg+='<polygon class="season-fill" points="'+pos.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" fill="'+L.tone+'"/>';
    if(names){const cx=pos.reduce((s,p)=>s+p[0],0)/n,cy=pos.reduce((s,p)=>s+p[1],0)/n;svg+='<text class="season-mark" x="'+cx.toFixed(1)+'" y="'+cy.toFixed(1)+'" text-anchor="middle">'+L.name.slice(0,2)+'</text>';}
  }
  for(let i=0;i<linesUpTo;i++){
    const a=pos[i],b=pos[(i+1)%n];
    svg+='<line class="season-line glow" filter="url(#gl'+L.key+')" style="animation-delay:'+(delay?(.5+i*.55).toFixed(2):0)+'s" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
    svg+='<line class="season-line" style="animation-delay:'+(delay?(.5+i*.55).toFixed(2):0)+'s" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
  }
  L.stars.forEach((t,i)=>{
    const [x,y]=pos[i],lit=!hidden||i<tapped,above=y>190;
    svg+='<g class="season-star'+(hidden&&i===tapped?' next':'')+(lit?' lit':'')+'"'+(hidden?' data-star="'+i+'" tabindex="0" role="button" aria-label="第 '+(i+1)+' 顆星"':'')+'>';
    svg+='<circle class="hit" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="26" fill="transparent"/>';
    svg+='<circle class="halo" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="15" fill="'+t.color+'" opacity=".22"/>';
    svg+='<path class="spike" d="M'+(x-19).toFixed(1)+' '+y.toFixed(1)+'H'+(x+19).toFixed(1)+'M'+x.toFixed(1)+' '+(y-19).toFixed(1)+'V'+(y+19).toFixed(1)+'" stroke="'+t.color+'"/>';
    svg+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="6.2" fill="'+t.color+'"/><circle cx="'+(x-1.8).toFixed(1)+'" cy="'+(y-1.8).toFixed(1)+'" r="2" fill="#fff" opacity=".85"/>';
    if(hidden)svg+='<text class="num" x="'+(x+11).toFixed(1)+'" y="'+(y-9).toFixed(1)+'">'+(i+1)+'</text>';
    if(names){
      const y1=above?y-26:y+22,y2=above?y-12:y+36;
      svg+='<text class="nm" x="'+x.toFixed(1)+'" y="'+y1.toFixed(1)+'" text-anchor="middle">'+t.n+'</text><text class="cn" x="'+x.toFixed(1)+'" y="'+y2.toFixed(1)+'" text-anchor="middle">'+t.con+'</text>';
    }
    svg+='</g>';
  });
  return svg+'</svg>';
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
    return '<article class="panel season-card'+(ok?'':' locked')+(done[i]?' done':'')+'" style="--tone:'+L.tone+'">'+emblem(L)+'<p class="eyebrow">'+L.season+'星象</p><h2>'+L.name+'</h2>'+
      '<p class="season-cons">'+L.stars.map(t=>t.n+'（'+t.con+'）').join('、')+'</p>'+
      (ok?'<div class="actions"><button type="button" class="btn '+(done[i]?'':'gold')+'" data-season-start="'+i+'">'+(done[i]?'再玩一次':'前往關卡')+'</button></div>':'<p class="season-lock">通過'+L.after+'後解鎖（還差 '+left+' 座宮殿）</p>')+
      (done[i]?'<p class="season-badge">✦ 已拿到「'+L.name+'」星光</p>':'')+'</article>';
  }).join('');
  const total=done.filter(Boolean).length;
  return heading('季節星象','季節大三角與秋季四邊形','和十二宮一樣有故事、認星星和星圖挑戰。每通過三座宮殿，就解鎖一關。已完成 '+total+' / 4。')+
    '<div class="actions page-back">'+button('returnVoyage','回到冒險','quiet')+'</div>'+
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
      diagram(L,{names:true,hidden:false,linesUpTo:L.stars.length,delay:true})+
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
})();
