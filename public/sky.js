/* 「星空」分頁：今晚抬頭看（依日期計算台灣看得到的黃道星座）＋全班一起點亮星空。 */
(()=>{
const LAT=23.7,LON=120.5; // 觀測地點：台灣中部
// 各星座中心位置 [赤經（時）, 赤緯（度）]，順序同十二宮
const CENTERS=[[2.6,21],[4.6,18],[7.1,22],[8.7,20],[10.6,15],[13.3,-3],[15.2,-16],[16.8,-28],[19.1,-28],[21,-19],[22.3,-10],[.5,13]];
const FAINT=new Set([3,6,9,10,11]); // 星星較暗，光害多的地方很難看到
const SEEN='heroes-of-the-zodiac-sightings';
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;

// 台灣當地日期
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());

// 台灣時間某天某時，距離 J2000 的天數
const daysAt=(date,hour)=>(Date.parse(date+'T00:00:00Z')+(hour-8)*3600000-Date.UTC(2000,0,1,12))/86400000;
// 天球座標（赤經、赤緯，單位度）換成天上的高度與方位（北 0 度，往東增加）
function horizon(ra,dec,days){
  const h=rad(280.46061837+360.98564736629*days+LON-ra),d=rad(dec),lat=rad(LAT);
  const alt=Math.asin(Math.sin(lat)*Math.sin(d)+Math.cos(lat)*Math.cos(d)*Math.cos(h));
  const az=Math.atan2(-Math.cos(d)*Math.sin(h),Math.sin(d)*Math.cos(lat)-Math.cos(d)*Math.cos(h)*Math.sin(lat));
  return {alt:deg(alt),az:(deg(az)+360)%360};
}
const locate=(i,date,hour)=>({i,...horizon(CENTERS[i][0]*15,CENTERS[i][1],daysAt(date,hour))});
// 現在的台灣時間（幾點，含小數）
const nowHour=()=>{const t=new Date(Date.now()+8*3600000);return t.getUTCHours()+t.getUTCMinutes()/60;};
const direction=az=>['北','東北','東','東南','南','西南','西','西北'][Math.round(az/45)%8];
const height=alt=>alt>65?'幾乎在頭頂':alt>40?'抬高頭看，在半空中':'靠近地平線上方';

// 把星座形狀縮放到指定的方框裡。lit 是已點亮的星星數
function shape(u,cx,cy,size,lit=u.points.length){
  const xs=u.points.map(p=>p[0]),ys=u.points.map(p=>p[1]);
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  const k=size/Math.max(w,h,1);
  const pts=u.points.map(([x,y])=>[cx+(x-Math.min(...xs)-w/2)*k,cy+(y-Math.min(...ys)-h/2)*k]);
  const r=Math.max(size/28,1.6);
  return u.edges.map(([a,b])=>'<line class="'+(a<lit&&b<lit?'on':'off')+'" x1="'+pts[a][0]+'" y1="'+pts[a][1]+'" x2="'+pts[b][0]+'" y2="'+pts[b][1]+'"/>').join('')+
    pts.map(([x,y],i)=>'<circle class="'+(i<lit?'on':'off')+'" cx="'+x+'" cy="'+y+'" r="'+(i<lit?r:r*.75)+'"/>').join('');
}

/* ── 真實星盤 ── */
const ZODIAC=['Ari','Tau','Gem','Cnc','Leo','Vir','Lib','Sco','Sgr','Cap','Aqr','Psc'];
const OTHERS={Ori:'獵戶座',UMa:'大熊座',UMi:'小熊座',Cas:'仙后座',CMa:'大犬座',CMi:'小犬座',Lyr:'天琴座',Cyg:'天鵝座',Aql:'天鷹座',And:'仙女座',Peg:'飛馬座',Aur:'御夫座',Per:'英仙座',Boo:'牧夫座',Cen:'半人馬座',Cru:'南十字座'};
// 亮星中文名 [赤經, 赤緯, 名稱]
const NAMED=[[101.29,-16.72,'天狼星'],[88.79,7.41,'參宿四'],[78.63,-8.2,'參宿七'],[114.83,5.22,'南河三'],[79.17,46,'五車二'],[279.23,38.78,'織女星'],[297.7,8.87,'牛郎星'],[310.36,45.28,'天津四'],[213.92,19.18,'大角星'],[201.3,-11.16,'角宿一'],[247.35,-26.43,'心宿二'],[152.09,11.97,'軒轅十四'],[68.98,16.51,'畢宿五'],[116.33,28.03,'北河三'],[344.41,-29.62,'北落師門'],[95.99,-52.7,'老人星'],[37.95,89.26,'北極星']];

// 月亮的位置和月相（簡化公式，誤差約 1～2 度）
function moonAt(days){
  const L=218.316+13.176396*days,M=rad(134.963+13.064993*days),F=rad(93.272+13.22935*days);
  const lon=rad(L+6.289*Math.sin(M)),lat=rad(5.128*Math.sin(F)),e=rad(23.439);
  const g=rad(357.529+.98560028*days),sun=rad(280.459+.98564736*days+1.915*Math.sin(g));
  const phase=((deg(lon-sun))%360+360)%360; // 0 新月、180 滿月
  const name=['新月','眉月','上弦月','盈凸月','滿月','虧凸月','下弦月','殘月'][Math.round(phase/45)%8];
  return {
    ra:deg(Math.atan2(Math.sin(lon)*Math.cos(e)-Math.tan(lat)*Math.sin(e),Math.cos(lon))),
    dec:deg(Math.asin(Math.sin(lat)*Math.cos(e)+Math.cos(lat)*Math.sin(e)*Math.sin(lon))),
    phase,name
  };
}
// 月亮亮面：右邊亮是漸圓，左邊亮是漸缺
function moonShape(x,y,r,phase){
  const waxing=phase<180,k=Math.cos(rad(phase)),rx=Math.abs(k)*r;
  const outer=waxing?1:0,inner=(k>0)===waxing?0:1;
  return '<circle class="moon-dark" cx="'+x+'" cy="'+y+'" r="'+r+'"/><path class="moon-lit" d="M'+x+' '+(y-r)+'A'+r+' '+r+' 0 0 '+outer+' '+x+' '+(y+r)+'A'+rx+' '+r+' 0 0 '+inner+' '+x+' '+(y-r)+'Z"/>';
}

// 四季代表日期與代表圖形。points＝[赤經, 赤緯]
const SEASONS={
  spring:{name:'春',day:'04-15',title:'春季大三角',points:[[213.92,19.18],[201.3,-11.16],[177.26,14.57]],
    tip:'先找到北斗七星，順著斗柄的弧線往下滑，會遇到橘色的大角星，再往下就是角宿一。它們和獅子尾巴的五帝座一連成大三角。'},
  summer:{name:'夏',day:'07-15',title:'夏季大三角',points:[[279.23,38.78],[297.7,8.87],[310.36,45.28]],
    tip:'抬頭找最亮的織女星，旁邊是牛郎星和天津四。織女和牛郎中間就是銀河的位置。南方低空還能看到紅色的心宿二。'},
  autumn:{name:'秋',day:'10-15',title:'秋季四邊形',points:[[346.19,15.21],[345.94,28.08],[2.1,29.09],[3.31,15.18]],
    tip:'秋天頭頂附近有四顆星排成大大的方形，是飛馬座的身體。找到它，就能順著找到仙女座和雙魚座。'},
  winter:{name:'冬',day:'01-15',title:'冬季大三角',points:[[88.79,7.41],[101.29,-16.72],[114.83,5.22]],
    tip:'先找獵戶座腰帶的三顆星。它的肩膀參宿四，和全天最亮的天狼星、小犬座的南河三，連成冬季大三角。'}
};

// 銀河：銀河盤面（銀緯 0°）換算成赤經赤緯，每 3 度一小段；越靠近銀河中心（人馬座方向）越亮
const GAL=(()=>{
  const ag=rad(192.85948),dg=rad(27.12825),ln=rad(122.93192),out=[];
  for(let l=0;l<=360;l+=3){
    const L=rad(l),ra=ag+Math.atan2(Math.sin(ln-L),-Math.sin(dg)*Math.cos(ln-L)),dec=Math.asin(Math.cos(dg)*Math.cos(ln-L));
    out.push({ra:(deg(ra)+360)%360,dec:deg(dec),glow:.5+.5*Math.cos(L)});
  }
  return out;
})();
// 亮星的星等：從真實星表找最靠近的那顆
const magOf=(a,d)=>{let best=9,gap=1e9;for(const [sa,sd,m] of skyData.stars){const g=Math.hypot((sa-a)*Math.cos(rad(d)),sd-d);if(g<gap){gap=g;best=m;}}return gap<1?best:null;};
const fmtMag=m=>(m<0?'−':'')+Math.abs(m).toFixed(1);

function dome(date,time,season,focus=null,quiz=null){
  const days=daysAt(date,time),R=186,n=v=>v.toFixed(1);
  // 天球座標換成圖上的位置；圓心是頭頂，抬頭看時東在左邊
  const place=(ra,dec)=>{
    const {alt,az}=horizon(ra,dec,days),r=R*(90-alt)/90;
    return {alt,x:200-Math.sin(rad(az))*r,y:200-Math.cos(rad(az))*r};
  };
  const path=c=>c.lines.map(line=>{
    const pts=line.map(([a,d])=>place(a,d));
    return pts.slice(1).map((p,i)=>pts[i].alt>0&&p.alt>0?'M'+n(pts[i].x)+' '+n(pts[i].y)+'L'+n(p.x)+' '+n(p.y):'').join('');
  }).join('');
  let lines='',labels='';
  for(const c of skyData.lines){
    const z=ZODIAC.indexOf(c.id),d=path(c);
    // 認識過的星座畫亮金線，還沒認識的淡淡的；被「帶我去找」指到的特別亮
    const known=z>=0&&z<state.completed;
    if(d)lines+='<path class="'+(z<0?'con':'con zodiac '+(known?'known':'unknown')+(z===focus?' pick':''))+'" d="'+d+'"/>';
    const name=z<0?OTHERS[c.id]:islands[z].name;
    if(!name)continue;
    if(quiz&&!quiz.done&&z>=0)continue; // 小挑戰時先把星座名字藏起來
    const p=place(...c.at);
    if(p.alt>(z<0?15:6))labels+='<text class="'+(z<0?'con-name':'zodiac-name '+(known?'known':'unknown'))+'" x="'+n(p.x)+'" y="'+n(p.y)+'" text-anchor="middle">'+name+'</text>';
  }
  let milky='';
  for(let i=1;i<GAL.length;i++){
    const A=GAL[i-1],B=GAL[i],p=place(A.ra,A.dec),q=place(B.ra,B.dec);
    if(p.alt<=-3||q.alt<=-3)continue;
    const g=(A.glow+B.glow)/2,seg='M'+n(p.x)+' '+n(p.y)+'L'+n(q.x)+' '+n(q.y);
    milky+='<path d="'+seg+'" stroke-width="38" opacity="'+(.05+.1*g*g).toFixed(3)+'"/><path d="'+seg+'" stroke-width="15" opacity="'+(.05+.12*g*g).toFixed(3)+'"/>';
  }
  milky='<g class="milky" fill="none" stroke="#cfdcff" stroke-linecap="round" filter="url(#milkyBlur)" aria-hidden="true">'+milky+'</g>';
  const stars=skyData.stars.map(([a,d,mag,bv])=>{
    const p=place(a,d);
    if(p.alt<=0)return '';
    const color=bv<0?'#cfe0ff':bv>1.2?'#ffc9a0':bv>.7?'#ffedc4':'#ffffff';
    const rr=Math.max(.55,(5-mag)*.62),halo=mag<2?'<circle cx="'+n(p.x)+'" cy="'+n(p.y)+'" r="'+n(rr*2.6)+'" fill="'+color+'" opacity=".14"/>':'';
    return halo+'<circle cx="'+n(p.x)+'" cy="'+n(p.y)+'" r="'+n(rr)+'" fill="'+color+'" opacity="'+(mag<3?1:.72)+'"/>';
  }).join('');
  const names=NAMED.map(([a,d,name])=>{
    const p=place(a,d);
    const m=magOf(a,d);
    return p.alt>5?'<text class="star-name" x="'+n(p.x+5)+'" y="'+n(p.y-4)+'">'+name+(m===null?'':'<tspan class="mag"> '+fmtMag(m)+' 等</tspan>')+'</text>':'';
  }).join('');
  let guide='';
  if(season){
    const pts=season.points.map(p=>place(...p));
    if(pts.every(p=>p.alt>0)){
      const mid=k=>pts.reduce((sum,p)=>sum+p[k],0)/pts.length;
      guide='<path class="asterism" d="M'+pts.map(p=>n(p.x)+' '+n(p.y)).join('L')+'Z"/><text class="asterism-name" x="'+n(mid('x'))+'" y="'+n(mid('y'))+'" text-anchor="middle">'+season.title+'</text>';
    }
  }
  let finder='',find='';
  if(quiz&&!quiz.done){
    finder=quiz.opts.map((i,k)=>{const f=place(CENTERS[i][0]*15,CENTERS[i][1]);return '<g class="quiz-tag"><circle cx="'+n(f.x)+'" cy="'+n(f.y)+'" r="11"/><text x="'+n(f.x)+'" y="'+n(f.y+4.5)+'" text-anchor="middle">'+'ABC'[k]+'</text></g>';}).join('');
  }
  if(quiz&&quiz.done)focus=quiz.target;
  if(focus!==null&&CENTERS[focus]){
    const f=place(CENTERS[focus][0]*15,CENTERS[focus][1]),u=islands[focus],where=horizon(CENTERS[focus][0]*15,CENTERS[focus][1],days);
    finder='<circle class="find-ring" cx="'+n(f.x)+'" cy="'+n(f.y)+'" r="16"/><circle class="find-ring second" cx="'+n(f.x)+'" cy="'+n(f.y)+'" r="16"/>';
    find='<p class="find-note"><b>'+u.name+'</b>：請面向<b>'+direction(where.az)+'方</b>，'+height(where.alt)+'。'+(FAINT.has(focus)?'星星比較暗，要到很暗的地方才看得到。':'找最亮的星「'+u.star+'」。')+'圖上閃閃發光的圓圈就是它。</p>';
  }
  const moon=moonAt(days),m=place(moon.ra,moon.dec);
  // 月亮每天位置不同，看季節星盤時不畫
  const moonDrawn=!season&&m.alt>0&&Math.abs(moon.phase-180)<165?moonShape(+n(m.x),+n(m.y),9,moon.phase)+'<text class="star-name" x="'+n(m.x)+'" y="'+n(m.y+21)+'" text-anchor="middle">月亮</text>':'';
  const compass=[['北',200,11],['南',200,399],['東',7,205],['西',393,205]];
  return '<svg class="sky-dome" viewBox="-4 -4 408 412" role="img" aria-label="依真實星表繪製的星盤，圓心是頭頂，圓周是地平線。可以拖曳轉動">'+
    '<defs><radialGradient id="domeSky"><stop offset="0" stop-color="#07102a"/><stop offset=".75" stop-color="#0c1a3c"/><stop offset="1" stop-color="#1f3560"/></radialGradient><filter id="milkyBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="domeClip"><circle cx="200" cy="200" r="'+R+'"/></clipPath></defs>'+
    '<g class="dome-turn"><circle class="dome-bg" cx="200" cy="200" r="'+R+'"/><circle class="dome-ring" cx="200" cy="200" r="'+R*2/3+'"/><circle class="dome-ring" cx="200" cy="200" r="'+R/3+'"/>'+
    '<path class="dome-zenith" d="M195 200H205M200 195V205"/><g clip-path="url(#domeClip)">'+milky+'</g>'+lines+guide+stars+labels+names+finder+moonDrawn+
    compass.map(([t,x,y])=>'<text class="dome-dir" x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>').join('')+'</g></svg>'+
    '<div class="dome-tools"><button type="button" class="btn" data-zoom="out" aria-label="縮小星盤">－ 縮小</button><span class="dome-level" aria-live="polite">100%</span><button type="button" class="btn" data-zoom="in" aria-label="放大星盤">＋ 放大</button></div>'+
    '<div class="dome-tools"><button type="button" class="btn" data-turn="-45" aria-label="星盤向左轉">↺ 左轉</button><button type="button" class="btn" data-turn="45" aria-label="星盤向右轉">右轉 ↻</button><button type="button" class="btn quiet" data-turn="reset">重置視角</button></div>'+
    '<p class="dome-facing" aria-live="polite"></p>'+find+'<p class="dome-legend">金色亮線是你已經認識的星座（'+state.completed+' / 12），淡淡的是還沒認識的。</p>'+
    '<p class="dome-legend real">真實星表：星點越大越亮，數字是星等，<b>數字越小越亮</b>（天狼星 −1.5 等，肉眼勉強看得到約 6 等）。星點的顏色代表溫度，藍白色較熱，橘紅色較冷。中間一條淡淡的光帶是<b>銀河</b>，也就是我們所在銀河系的盤面。</p>'+
    (season?'':'<p class="moon-note">'+(moonDrawn?'今晚的月亮：<b>'+moon.name+'</b>':'這個時間看不到月亮（月相：'+moon.name+'）')+'</p>');
}

let tab='tonight',season='today',angle=0,hour=20,focus=null,quiz=null,classCode='',timer=null,request=0;
const root=document.createElement('div');
root.className='sky';

function sightings(){
  try{return JSON.parse(localStorage.getItem(SEEN))||{};}catch{return {};}
}

/* ── 找亮星小挑戰：不計分，答錯就把答案亮出來 ── */
function quizCard(list){
  const easy=list.filter(s=>!FAINT.has(s.i));
  if(!quiz){
    return easy.length<3?'':'<div class="quiz-card"><b>✦ 找亮星小挑戰</b><p>天上有三個星座把名字藏起來了，你認得出是哪一個嗎？</p><button type="button" class="btn gold" data-quiz="start">來玩</button></div>';
  }
  const name=islands[quiz.target].name;
  if(!quiz.done){
    return '<div class="quiz-card"><b>✦ 找亮星小挑戰</b><p>圖上的 A、B、C 三個星座，哪一個是「<b>'+name+'</b>」？</p><p class="sub">小提示：看下面清單，它在哪個方向、亮星叫什麼名字。</p><div class="actions">'+quiz.opts.map((_,k)=>'<button type="button" class="btn" data-qpick="'+k+'">'+'ABC'[k]+'</button>').join('')+'<button type="button" class="btn quiet" data-quiz="stop">不玩了</button></div></div>';
  }
  return '<div class="quiz-card done"><b>'+(quiz.pick===quiz.opts.indexOf(quiz.target)?'✦ 答對了。':'✦ 這題比較難。')+'</b><p>閃閃發光的圓圈就是「<b>'+name+'</b>」，名字都顯示出來囉。</p><div class="actions"><button type="button" class="btn gold" data-quiz="start">再玩一題</button><button type="button" class="btn quiet" data-quiz="stop">結束</button></div></div>';
}
function startQuiz(){
  const info=SEASONS[season],time=hour==='now'?nowHour():hour;
  const date=info?today().slice(0,4)+'-'+info.day:today();
  const easy=islands.map((u,i)=>locate(i,date,time)).filter(s=>s.alt>15&&!FAINT.has(s.i)).map(s=>s.i);
  if(easy.length<3){quiz=null;return;}
  const opts=easy.sort(()=>Math.random()-.5).slice(0,3);
  quiz={opts,target:opts[Math.floor(Math.random()*3)],done:false,pick:null};
  focus=null;
}

/* ── 今晚抬頭看 ── */
function tonightView(){
  const info=SEASONS[season],seen=sightings(),time=hour==='now'?nowHour():hour;
  const date=info?today().slice(0,4)+'-'+info.day:today();
  const daytime=!info&&time>6&&time<17.5;
  const list=islands.map((u,i)=>locate(i,date,time)).filter(s=>s.alt>15).sort((a,b)=>(FAINT.has(a.i)-FAINT.has(b.i))||b.alt-a.alt);
  const [,month,day]=date.split('-').map(Number);
  const hours=[...(info?[]:[['now','現在']]),[19,'晚上 7 點'],[20,'晚上 8 點'],[21,'晚上 9 點'],[23,'晚上 11 點'],[26,'凌晨 2 點']];
  const seasons=[['today','今天'],...Object.entries(SEASONS).map(([k,s])=>[k,s.name+'天'])];
  const picks=list.slice(0,3).map(s=>islands[s.i].name).join('、');
  const quick=info?'':'<div class="tonight-card"><button type="button" class="btn gold" data-tonight="1">✦ 一鍵看今晚的夜空</button><p>'+(daytime?'現在是白天，會帶你看今晚 8 點的夜空。':'今晚先找：<b>'+picks+'</b>')+'</p></div>';
  return quick+'<div class="sky-hours" role="group" aria-label="選擇季節"><b>季節</b>'+
    seasons.map(([k,t])=>'<button type="button" class="btn" data-season="'+k+'" aria-pressed="'+(k===season)+'">'+t+'</button>').join('')+'</div>'+
    '<div class="sky-hours" role="group" aria-label="選擇觀星時間"><b>'+month+' 月 '+day+' 日</b>'+
    hours.map(([h,t])=>'<button type="button" class="btn" data-hour="'+h+'" aria-pressed="'+(h===hour)+'">'+t+'</button>').join('')+'</div>'+
    (daytime?'<p class="sky-day">現在是白天，太陽太亮看不到星星。這是此刻藏在藍天後面的星空。</p>':'')+
    '<div class="sky-grid"><div class="panel">'+dome(date,time,info,focus,quiz)+'<p class="sub">拖曳可以轉動星盤：把你面向的方向轉到下面，再舉到頭上對照。雙指開合或滾輪可以放大，放大後拖曳是移動畫面。金色是黃道星座。</p></div>'+
    '<div class="panel">'+(info?'<div class="season-card"><h2>'+info.name+'季星空 · '+info.title+'</h2><p>'+info.tip+'</p></div><h3>這時看得到的黃道星座</h3>':
      quizCard(list)+'<h2>今晚找找看</h2><p class="sub">我的觀星紀錄：看過 <b>'+Object.keys(seen).length+'</b> / 12 個星座</p>')+'<ul class="sky-list">'+
    list.map(s=>{
      const u=islands[s.i];
      return '<li><div><h3>'+u.symbol+'︎ '+u.name+(s.i===list[0].i?'<span class="sky-tag">先找這個</span>':'')+'</h3>'+
        '<p>往<b>'+direction(s.az)+'方</b>看，'+height(s.alt)+'。'+(FAINT.has(s.i)?'星星比較暗，要到很暗的地方。':'找亮星「'+u.star+'」。')+'</p></div>'+
        '<div class="sky-acts"><button type="button" class="btn '+(focus===s.i?'gold':'quiet')+'" data-find="'+s.i+'">帶我去找</button>'+(info?'':'<button type="button" class="btn '+(seen[s.i]?'gold':'')+'" data-seen="'+s.i+'" aria-pressed="'+Boolean(seen[s.i])+'">'+(seen[s.i]?'✓ 看過了':'我看到了')+'</button>')+'</div></li>';
    }).join('')+'</ul><p class="sub">晚上觀星請找大人陪同。雲多或光害強的時候看不到是正常的。</p></div></div>';
}

/* ── 全班星空 ── */
function account(){
  try{return JSON.parse(localStorage.getItem('heroes-of-the-zodiac-cloud'));}catch{return null;}
}
function codeForm(message=''){
  return '<form class="panel sky-code" data-sky="code"><h2>看看全班點亮了多少星光</h2><p class="sub">加入班級的同學會自動看到自己班的星空。也可以輸入班級代碼查看。</p>'+
    '<label>班級代碼 <input name="code" maxlength="6" autocomplete="off" required></label><button type="submit" class="btn gold">查看</button>'+
    '<p class="cloud-message" role="alert">'+escapeHtml(message)+'</p></form>';
}
function classBoard(data){
  const total=data.students,sum=data.passed.reduce((a,b)=>a+b,0);
  const percent=total?Math.round(100*sum/(total*12)):0;
  const complete=data.passed.filter(n=>total&&n===total).length;
  return '<div class="class-sky"><div class="class-head"><div><h2>'+escapeHtml(data.title)+'的星空</h2>'+
    '<p>'+total+' 位旅人 · 已收集 <b>'+sum+'</b> 道星光 · 完成 <b>'+complete+'</b> / 12 個星座</p></div>'+
    '<div class="actions">'+(classCode?'<button type="button" class="btn quiet" data-sky="leave">換班級</button>':'')+'<button type="button" class="btn" data-sky="full">全螢幕投影</button></div></div>'+
    '<div class="class-bar" role="progressbar" aria-label="全班進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><i style="width:'+percent+'%"></i><span>'+percent+'%</span></div>'+
    '<ul class="class-grid">'+islands.map((u,i)=>{
      const n=data.passed[i],done=total>0&&n===total;
      const lit=n?Math.max(1,Math.floor(u.points.length*n/total)):0;
      return '<li class="'+(done?'complete':'')+'"><svg viewBox="0 0 120 90" aria-hidden="true">'+shape(u,60,45,72,lit)+'</svg><b>'+u.name+'</b><small>'+(done?'✦ 全班點亮！':n+' / '+total+' 人通過')+'</small></li>';
    }).join('')+'</ul>'+
    (total?'':'<p class="sub">這個班級還沒有同學加入。</p>')+'</div>';
}
async function loadClass(){
  const slot=root.querySelector('[data-sky=body]');
  const mine=account(),turn=++request;
  if(!classCode&&!mine){slot.innerHTML=codeForm();return;}
  try{
    const res=await fetch('/api/sky'+(classCode?'?class='+encodeURIComponent(classCode):''),{headers:classCode?{}:{authorization:'Bearer '+mine.token}});
    const data=await res.json().catch(()=>({}));
    if(turn!==request||tab!=='class')return;
    if(!res.ok){
      const message=data.error||'連線失敗，請稍後再試。';
      classCode='';slot.innerHTML=codeForm(message);return;
    }
    slot.innerHTML=classBoard(data);
  }catch{
    if(turn===request&&tab==='class'&&!slot.querySelector('.class-sky'))slot.innerHTML=codeForm('連線失敗，請稍後再試。');
  }
}

function draw(){
  clearInterval(timer);
  request++;
  root.innerHTML='<div class="sky-tabs" role="group" aria-label="星空內容">'+
    [['tonight','今晚抬頭看'],['class','全班星空']].map(([k,t])=>'<button type="button" class="btn" data-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+t+'</button>').join('')+
    '</div><div data-sky="body">'+(tab==='tonight'?tonightView():'<p class="sub">讀取中…</p>')+'</div>';
  fingers.clear();grab=null;
  if(tab!=='class'){turn(angle);applyView();return;}
  loadClass();
  // 投影時每 15 秒更新一次
  timer=setInterval(()=>{
    if(!root.isConnected){clearInterval(timer);return;}
    if(!document.hidden&&root.querySelector('.class-sky'))loadClass();
  },15000);
}

/* ── 帶我去找：把星盤轉到那個方向，再讓它閃一下 ── */
function findIt(i){
  const info=SEASONS[season],time=hour==='now'?nowHour():hour;
  const date=info?today().slice(0,4)+'-'+info.day:today();
  const spot=locate(i,date,time);
  focus=i;
  angle=((spot.az-180)%360+360)%360; // 讓那個方向轉到畫面下方，剛好是你面向的方向
  view={zoom:1,x:200,y:202};
  draw();
  root.querySelector('.sky-dome')?.scrollIntoView({block:'center',behavior:calmMotion()?'auto':'smooth'});
}

/* ── 轉動星盤 ── */
// 整個星盤轉 angle 度，文字反向轉回來保持正的
function turn(value){
  angle=((value%360)+360)%360;
  const g=root.querySelector('.dome-turn');
  if(!g)return;
  g.setAttribute('transform','rotate('+angle+' 200 200)');
  g.querySelectorAll('text').forEach(t=>t.setAttribute('transform','rotate('+(-angle)+' '+t.getAttribute('x')+' '+t.getAttribute('y')+')'));
  root.querySelector('.dome-facing').textContent='圖的下方是'+direction((angle+180)%360)+'方';
}
/* ── 放大縮小 ── */
const MAX_ZOOM=4;
let view={zoom:1,x:200,y:202};
function applyView(){
  const svg=root.querySelector('.sky-dome');
  if(!svg)return;
  const w=408/view.zoom,h=412/view.zoom;
  // 放大後可以移動，但不能移出星盤外
  const keep=(v,mid,full,part)=>Math.min(mid+(full-part)/2,Math.max(mid-(full-part)/2,v));
  view.x=keep(view.x,200,408,w);
  view.y=keep(view.y,202,412,h);
  svg.setAttribute('viewBox',(view.x-w/2)+' '+(view.y-h/2)+' '+w+' '+h);
  // 文字放大得比星星慢，才不會擠在一起
  svg.style.setProperty('--zk',Math.sqrt(view.zoom));
  svg.classList.toggle('zoomed',view.zoom>1);
  root.querySelector('.dome-level').textContent=Math.round(view.zoom*100)+'%';
  root.querySelector('[data-zoom=out]').disabled=view.zoom<=1;
  root.querySelector('[data-zoom=in]').disabled=view.zoom>=MAX_ZOOM;
}
// 縮放到指定倍率；有給畫面座標時，手指或游標下的那一點保持不動
function zoomTo(zoom,at){
  const svg=root.querySelector('.sky-dome');
  if(!svg)return;
  const next=Math.min(MAX_ZOOM,Math.max(1,zoom));
  if(at){
    const box=svg.getBoundingClientRect();
    const fx=(at.x-box.left)/box.width-.5,fy=(at.y-box.top)/box.height-.5;
    view.x+=fx*408*(1/view.zoom-1/next);
    view.y+=fy*412*(1/view.zoom-1/next);
  }
  view.zoom=next;
  applyView();
}

// 一指：原始大小時轉動，放大時移動。兩指：開合縮放
const fingers=new Map();
let grab=null;
function startGrab(){
  const svg=root.querySelector('.sky-dome');
  const [p,q]=[...fingers.values()];
  if(!p||!svg)grab=null;
  else if(q)grab={mode:'pinch',svg,gap:Math.hypot(p.x-q.x,p.y-q.y)||1,zoom:view.zoom};
  else if(view.zoom>1)grab={mode:'move',svg,x:p.x,y:p.y,cx:view.x,cy:view.y};
  else grab={mode:'turn',svg,from:pointerAngle({clientX:p.x,clientY:p.y},svg)-angle};
}
function pointerAngle(e,svg){
  const box=svg.getBoundingClientRect();
  return deg(Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2));
}
root.addEventListener('pointerdown',e=>{
  const svg=e.target.closest('.sky-dome');
  if(!svg)return;
  e.preventDefault();
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{svg.setPointerCapture(e.pointerId);}catch{}
  startGrab();
});
root.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId)||!grab)return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(grab.mode==='pinch'){
    const [p,q]=[...fingers.values()];
    zoomTo(grab.zoom*Math.hypot(p.x-q.x,p.y-q.y)/grab.gap,{x:(p.x+q.x)/2,y:(p.y+q.y)/2});
  }else if(grab.mode==='move'){
    const box=grab.svg.getBoundingClientRect();
    view.x=grab.cx-(e.clientX-grab.x)/box.width*408/view.zoom;
    view.y=grab.cy-(e.clientY-grab.y)/box.height*412/view.zoom;
    applyView();
  }else turn(pointerAngle(e,grab.svg)-grab.from);
});
for(const type of ['pointerup','pointercancel'])root.addEventListener(type,e=>{
  if(fingers.delete(e.pointerId))startGrab();
});
root.addEventListener('wheel',e=>{
  if(!e.target.closest('.sky-dome'))return;
  e.preventDefault();
  zoomTo(view.zoom*(e.deltaY<0?1.15:1/1.15),{x:e.clientX,y:e.clientY});
},{passive:false});

root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;draw();}
  else if(b.dataset.quiz==='start'){startQuiz();const y=scrollY;draw();scrollTo(0,y);}
  else if(b.dataset.quiz==='stop'){quiz=null;const y=scrollY;draw();scrollTo(0,y);}
  else if(b.dataset.qpick!==undefined&&quiz){quiz.pick=Number(b.dataset.qpick);quiz.done=true;const y=scrollY;draw();scrollTo(0,y);}
  else if(b.dataset.find!==undefined){quiz=null;findIt(Number(b.dataset.find));}
  else if(b.dataset.tonight){
    season='today';focus=null;quiz=null;
    const t=nowHour();hour=t>6&&t<17.5?20:'now';
    const time=hour==='now'?nowHour():hour;
    const best=islands.map((u,i)=>locate(i,today(),time)).filter(s=>s.alt>15).sort((a,b)=>(FAINT.has(a.i)-FAINT.has(b.i))||b.alt-a.alt)[0];
    if(best)findIt(best.i);else draw();
  }
  else if(b.dataset.hour){focus=null;quiz=null;hour=b.dataset.hour==='now'?'now':Number(b.dataset.hour);const y=scrollY;draw();scrollTo(0,y);}
  else if(b.dataset.season){
    season=b.dataset.season;focus=null;quiz=null;
    if(season!=='today'&&hour==='now')hour=20;
    const y=scrollY;draw();scrollTo(0,y);
  }
  else if(b.dataset.zoom)zoomTo(view.zoom*(b.dataset.zoom==='in'?1.5:1/1.5));
  else if(b.dataset.turn==='reset'){view={zoom:1,x:200,y:202};applyView();turn(0);}
  else if(b.dataset.turn)turn(angle+Number(b.dataset.turn));
  else if(b.dataset.seen){
    const seen=sightings(),i=b.dataset.seen;
    if(seen[i])delete seen[i];else seen[i]=today();
    try{localStorage.setItem(SEEN,JSON.stringify(seen));}catch{}
    const y=scrollY;draw();scrollTo(0,y);
  }
  else if(b.dataset.sky==='leave'){classCode='';root.querySelector('[data-sky=body]').innerHTML=codeForm();clearInterval(timer);}
  else if(b.dataset.sky==='full'){
    if(document.fullscreenElement)document.exitFullscreen();
    else root.requestFullscreen?.().catch(()=>notice('這個瀏覽器無法全螢幕。'));
  }
});
root.addEventListener('submit',e=>{
  e.preventDefault();
  classCode=new FormData(e.target).get('code').trim().toUpperCase();
  draw();
});

document.addEventListener('zodiac:rendered',()=>{
  const slot=document.querySelector('#skyRoot');
  if(!slot)return;
  slot.append(root);
  draw();
});
// 老師後台的「全班星空」按鈕
window.openClassSky=code=>{tab='class';classCode=code;navigate('sky');};
})();
