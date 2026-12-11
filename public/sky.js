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

function dome(date,time){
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
    if(d)lines+='<path class="'+(z<0?'con':'con zodiac')+'" d="'+d+'"/>';
    const name=z<0?OTHERS[c.id]:islands[z].name;
    if(!name)continue;
    const p=place(...c.at);
    if(p.alt>(z<0?15:6))labels+='<text class="'+(z<0?'con-name':'zodiac-name')+'" x="'+n(p.x)+'" y="'+n(p.y)+'" text-anchor="middle">'+name+'</text>';
  }
  const stars=skyData.stars.map(([a,d,mag,bv])=>{
    const p=place(a,d);
    if(p.alt<=0)return '';
    const color=bv<0?'#cfe0ff':bv>1.2?'#ffc9a0':bv>.7?'#ffedc4':'#ffffff';
    return '<circle cx="'+n(p.x)+'" cy="'+n(p.y)+'" r="'+n(Math.max(.55,(5-mag)*.62))+'" fill="'+color+'" opacity="'+(mag<3?1:.72)+'"/>';
  }).join('');
  const names=NAMED.map(([a,d,name])=>{
    const p=place(a,d);
    return p.alt>5?'<text class="star-name" x="'+n(p.x+5)+'" y="'+n(p.y-4)+'">'+name+'</text>':'';
  }).join('');
  const moon=moonAt(days),m=place(moon.ra,moon.dec);
  const moonDrawn=m.alt>0&&Math.abs(moon.phase-180)<165?moonShape(+n(m.x),+n(m.y),9,moon.phase)+'<text class="star-name" x="'+n(m.x)+'" y="'+n(m.y+21)+'" text-anchor="middle">月亮</text>':'';
  const compass=[['北',200,11],['南',200,399],['東',7,205],['西',393,205]];
  return '<svg class="sky-dome" viewBox="-4 -4 408 412" role="img" aria-label="依真實星表繪製的星盤，圓心是頭頂，圓周是地平線">'+
    '<defs><radialGradient id="domeSky"><stop offset="0" stop-color="#07102a"/><stop offset=".75" stop-color="#0c1a3c"/><stop offset="1" stop-color="#1f3560"/></radialGradient></defs>'+
    '<circle class="dome-bg" cx="200" cy="200" r="'+R+'"/><circle class="dome-ring" cx="200" cy="200" r="'+R*2/3+'"/><circle class="dome-ring" cx="200" cy="200" r="'+R/3+'"/>'+
    '<path class="dome-zenith" d="M195 200H205M200 195V205"/>'+lines+stars+labels+names+moonDrawn+
    compass.map(([t,x,y])=>'<text class="dome-dir" x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>').join('')+'</svg>'+
    '<p class="moon-note">'+(moonDrawn?'今晚的月亮：<b>'+moon.name+'</b>':'這個時間看不到月亮（月相：'+moon.name+'）')+'</p>';
}

let tab='tonight',hour=20,classCode='',timer=null,request=0;
const root=document.createElement('div');
root.className='sky';

function sightings(){
  try{return JSON.parse(localStorage.getItem(SEEN))||{};}catch{return {};}
}

/* ── 今晚抬頭看 ── */
function tonightView(){
  const date=today(),seen=sightings(),time=hour==='now'?nowHour():hour;
  const daytime=time>6&&time<17.5;
  const list=islands.map((u,i)=>locate(i,date,time)).filter(s=>s.alt>15).sort((a,b)=>(FAINT.has(a.i)-FAINT.has(b.i))||b.alt-a.alt);
  const [,month,day]=date.split('-').map(Number);
  const hours=[['now','現在'],[19,'晚上 7 點'],[20,'晚上 8 點'],[21,'晚上 9 點'],[23,'晚上 11 點']];
  return '<div class="sky-hours" role="group" aria-label="選擇觀星時間"><b>'+month+' 月 '+day+' 日</b>'+
    hours.map(([h,t])=>'<button type="button" class="btn" data-hour="'+h+'" aria-pressed="'+(h===hour)+'">'+t+'</button>').join('')+'</div>'+
    (daytime?'<p class="sky-day">現在是白天，太陽太亮看不到星星。這是此刻藏在藍天後面的星空。</p>':'')+
    '<div class="sky-grid"><div class="panel">'+dome(date,time)+'<p class="sub">用法：面向南方，把星盤舉到頭上。圓心是正頭頂，越靠外圈越接近地面。金色是黃道星座，越大的點代表星星越亮。</p></div>'+
    '<div class="panel"><h2>今晚找找看</h2><p class="sub">我的觀星紀錄：看過 <b>'+Object.keys(seen).length+'</b> / 12 個星座</p><ul class="sky-list">'+
    list.map(s=>{
      const u=islands[s.i];
      return '<li><div><h3>'+u.symbol+'︎ '+u.name+(s.i===list[0].i?'<span class="sky-tag">先找這個</span>':'')+'</h3>'+
        '<p>往<b>'+direction(s.az)+'方</b>看，'+height(s.alt)+'。'+(FAINT.has(s.i)?'星星比較暗，要到很暗的地方。':'找亮星「'+u.star+'」。')+'</p></div>'+
        '<button type="button" class="btn '+(seen[s.i]?'gold':'')+'" data-seen="'+s.i+'" aria-pressed="'+Boolean(seen[s.i])+'">'+(seen[s.i]?'✓ 看過了':'我看到了')+'</button></li>';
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
  if(tab!=='class')return;
  loadClass();
  // 投影時每 15 秒更新一次
  timer=setInterval(()=>{
    if(!root.isConnected){clearInterval(timer);return;}
    if(!document.hidden&&root.querySelector('.class-sky'))loadClass();
  },15000);
}

root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;draw();}
  else if(b.dataset.hour){hour=b.dataset.hour==='now'?'now':Number(b.dataset.hour);draw();}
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
