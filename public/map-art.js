/* 黃銅星象羅盤與地圖上的彎曲石階。 */
function brassCompass(){
  const at=(deg,r)=>{const a=(deg-90)*Math.PI/180;return [(200+Math.cos(a)*r).toFixed(1),(200+Math.sin(a)*r).toFixed(1)];};
  let ticks='';
  for(let i=0;i<72;i++){
    const long=i%6===0;
    const [x1,y1]=at(i*5,long?160:166),[x2,y2]=at(i*5,174);
    ticks+='<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke-width="'+(long?3:1.2)+'"/>';
  }
  const signs=islands.map((u,i)=>{
    const [x,y]=at(i*30,135),[lx,ly]=at(i*30+15,118),[hx,hy]=at(i*30+15,155);
    return '<path d="M'+lx+' '+ly+'L'+hx+' '+hy+'" stroke="#c9a45c" stroke-width="1" opacity=".55"/>'+
      '<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" font-size="25" fill="#ffe3a3" font-family="Segoe UI Symbol,serif">'+u.symbol+'︎</text>';
  }).join('');
  // 八芒方位星：每一角分成亮、暗兩半，看起來有立體感
  const ray=(deg,len,half)=>{
    const [tx,ty]=at(deg,len),[lx,ly]=at(deg-half,30),[rx,ry]=at(deg+half,30);
    return '<path d="M200 200L'+lx+' '+ly+'L'+tx+' '+ty+'Z" fill="#f6d98f"/><path d="M200 200L'+rx+' '+ry+'L'+tx+' '+ty+'Z" fill="#8f6628"/>';
  };
  const rose=[45,135,225,315].map(d=>ray(d,76,24)).join('')+[0,90,180,270].map(d=>ray(d,106,22)).join('');
  const metal=(id,stops)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1">'+stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return '<span class="intro-compass" aria-hidden="true"><svg viewBox="0 0 400 400" focusable="false"><defs>'+
    metal('cmpBrass',['#fff0b8','#c9963f','#6e4a17','#e8bd64','#8a5f20'])+
    metal('cmpInner',['#6e4a17','#f4d388','#8a5f20'])+
    '<radialGradient id="cmpSky" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#2f4d7d"/><stop offset=".6" stop-color="#152647"/><stop offset="1" stop-color="#080f21"/></radialGradient></defs>'+
    '<circle cx="200" cy="200" r="196" fill="url(#cmpBrass)"/>'+
    '<circle cx="200" cy="200" r="181" fill="#3a280d"/>'+
    '<circle cx="200" cy="200" r="178" fill="#efdcae"/>'+
    '<g stroke="#4a3310">'+ticks+'</g>'+
    '<circle cx="200" cy="200" r="158" fill="url(#cmpInner)"/>'+
    '<circle cx="200" cy="200" r="153" fill="url(#cmpSky)"/>'+
    '<circle cx="200" cy="200" r="118" fill="none" stroke="#c9a45c" stroke-width="1.5"/>'+
    '<circle cx="200" cy="200" r="86" fill="none" stroke="#c9a45c" stroke-width="1" stroke-dasharray="2 6"/>'+
    signs+rose+
    '<g class="compass-needle"><path d="M200 92L213 200H187Z" fill="#d9483a" stroke="#5c140d" stroke-width="2"/><path d="M200 92L200 200H187Z" fill="#f2796a"/>'+
    '<path d="M200 308L187 200H213Z" fill="#e8eef7" stroke="#394a63" stroke-width="2"/><path d="M200 308L200 200H213Z" fill="#a9b8cf"/></g>'+
    '<circle cx="200" cy="200" r="19" fill="url(#cmpBrass)" stroke="#3a280d" stroke-width="2.5"/><circle cx="200" cy="200" r="7" fill="#7fd6ff"/><circle cx="197.5" cy="197.5" r="2.4" fill="#fff"/>'+
    // 玻璃反光
    '<path d="M70 160C88 90 160 52 232 62C170 80 112 118 70 160Z" fill="#fff" opacity=".17"/>'+
    '</svg></span>';
}

// 把宮殿座標連成彎曲的路，左右交替彎
function stairPath(points,first=0){
  if(!points.length)return '';
  return points.slice(1).reduce((d,[x,y],i)=>{
    const [px,py]=points[i],dx=x-px,bend=(i+first)%2?-3.2:3.6;
    return d+'C'+(px+dx*.3)+' '+(py+bend)+' '+(px+dx*.7)+' '+(y+bend)+' '+x+' '+y;
  },'M'+points[0][0]+' '+points[0][1]);
}

/* ── 立體石階 ──
   依照地圖實際大小，沿著彎曲路線一階一階畫出踏面和側面。越高（越遠）的階梯越小。 */
function buildStairs(map){
  const W=map.clientWidth,H=map.clientHeight;
  if(!W||!H)return;
  map.querySelector('.sanctuary-steps')?.remove();
  const moving=map.classList.contains('sanctuary-transit');
  const opened=state.completed-(moving?1:0);
  const pts=voyage.ascent;
  const n=v=>v.toFixed(1);
  let body='',flow='';
  // 先畫高處的路段，低處（近的）蓋在上面
  for(let i=pts.length-2;i>=0;i--){
    const [x0,y0]=pts[i],[x3,y3]=pts[i+1],dx=x3-x0,bend=i%2?-3.2:3.6;
    const c=[[x0,y0],[x0+dx*.3,y0+bend],[x0+dx*.7,y3+bend],[x3,y3]].map(([x,y])=>[x*W/100,y*H/100]);
    const at=t=>{const u=1-t;return [0,1].map(k=>u*u*u*c[0][k]+3*u*u*t*c[1][k]+3*u*t*t*c[2][k]+t*t*t*c[3][k]);};
    // 每走固定距離放一階
    const steps=[];
    let last=c[0],walked=0;
    for(let k=1;k<=200;k++){
      const p=at(k/200);
      walked+=Math.hypot(p[0]-last[0],p[1]-last[1]);
      const size=.7+.45*p[1]/H;
      if(walked>=8*size){
        steps.push({x:p[0],y:p[1],size,run:Math.abs(p[0]-last[0])/walked});
        walked=0;
      }
      last=p;
    }
    const lit=i<opened,fresh=moving&&i===transit?.from;
    const draw=on=>steps.slice().sort((a,b)=>a.y-b.y).map(s=>{
      // 路越陡，階梯越寬（正面看到樓梯）；路越平，階梯越短
      const w=(21-8*s.run)*s.size,top=4.6*s.size,side=4*s.size,skew=2.2*s.size;
      const l=s.x-w/2,r=s.x+w/2,y=s.y-top/2;
      return '<ellipse class="step-shadow" cx="'+n(s.x+2)+'" cy="'+n(y+top+side+1)+'" rx="'+n(w*.62)+'" ry="'+n(side*.8)+'"/>'+
        '<path class="step-side" d="M'+n(l)+' '+n(y+top)+'H'+n(r)+'V'+n(y+top+side)+'H'+n(l)+'Z"/>'+
        '<path class="step-top" d="M'+n(l+skew)+' '+n(y)+'H'+n(r-skew)+'L'+n(r)+' '+n(y+top)+'H'+n(l)+'Z"/>'+
        '<path class="step-edge" d="M'+n(l+.8)+' '+n(y+top)+'H'+n(r-.8)+'"/>';
    }).join('')+(on?lamp(steps[Math.floor(steps.length/2)]):'');
    const group=(on,extra='')=>'<g class="'+(on?'steps-lit':'steps-dim')+extra+'">'+draw(on)+'</g>';
    body+=fresh?group(false)+group(true,' stair-new'):group(lit);
    if(lit)flow='C'+c.slice(1).map(([x,y])=>n(x)+' '+n(y)).join(' ')+flow;
  }
  function lamp(s){
    if(!s)return '';
    const x=s.x+13*s.size,y=s.y-3*s.size,k=s.size;
    return '<path class="lamp-post" d="M'+n(x)+' '+n(y+5*k)+'V'+n(y-7*k)+'"/><circle class="lamp-glow" cx="'+n(x)+'" cy="'+n(y-10*k)+'" r="'+n(8*k)+'"/>'+
      '<path class="lamp-flame" d="M'+n(x)+' '+n(y-16*k)+'C'+n(x+5*k)+' '+n(y-10*k)+' '+n(x+3*k)+' '+n(y-6*k)+' '+n(x)+' '+n(y-6*k)+'C'+n(x-3*k)+' '+n(y-6*k)+' '+n(x-5*k)+' '+n(y-10*k)+' '+n(x)+' '+n(y-16*k)+'Z"/>';
  }
  if(flow)flow='<path class="stair-flow" d="M'+n(pts[0][0]*W/100)+' '+n(pts[0][1]*H/100)+flow+'"/>';
  const grad=(id,a,b)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  map.querySelector('.sanctuary-path').insertAdjacentHTML('afterend',
    '<svg class="sanctuary-steps" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs>'+
    grad('stoneTop','#d3d9e4','#99a2b6')+grad('stoneSide','#697289','#363d52')+grad('goldTop','#fff1c9','#f0bb62')+grad('goldSide','#b97a32','#6a3d15')+
    '<radialGradient id="lampLight"><stop offset="0" stop-color="#ffd070" stop-opacity=".85"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient></defs>'+body+flow+'</svg>');
}
const stairWatcher=new ResizeObserver(entries=>entries.forEach(e=>buildStairs(e.target)));
document.addEventListener('zodiac:rendered',()=>{
  stairWatcher.disconnect();
  document.querySelectorAll('.sanctuary').forEach(map=>{buildStairs(map);stairWatcher.observe(map);});
});

/* ── 地圖上的神殿位置 ──
   每筆是 [左右 %, 神殿底部高度 %, 寬度 %]，順序是白羊宮到雙魚宮，最後是山頂神殿。
   背景圖的岩石平台畫在同樣的位置，改座標要重畫背景。 */
const mapLayouts={
  land:[[10,94,15],[32.5,96,14.5],[56,93,14],[83,87,14],[68,69,12.5],[45,73,12.5],[20,70,12.5],[9,47,11],[31,49,11],[56,46,11],[84,48,11],[68,28,10.5],[38,27,17]],
  port:[[17,96,26],[50,97.5,26],[82,93.5,26],[75,78,24],[45,80.5,24],[16,77,24],[22,61,23],[52,63,23],[82,59.5,23],[73,44,22],[41,45,22],[17,30,22],[62,24,38]]
};
/*layouts-end*/
/* 減少動態效果：遊戲裡的開關，或裝置本身的設定 */
const CALM_KEY='heroes-of-the-zodiac-calm';
let calmChoice=null;
try{calmChoice=localStorage.getItem(CALM_KEY);}catch{}
const calmMotion=()=>calmChoice===null?window.matchMedia('(prefers-reduced-motion: reduce)').matches:calmChoice==='1';
function setCalmMotion(on){
  calmChoice=on?'1':'0';
  try{localStorage.setItem(CALM_KEY,calmChoice);}catch{}
}
// 直向手機用直的地圖
const narrowMap=window.matchMedia('(max-width:700px) and (orientation:portrait)');
function useMapLayout(){
  voyage.ascent=mapLayouts[narrowMap.matches?'port':'land'].map(([x,y])=>[x,y]);
}
narrowMap.addEventListener('change',()=>{if(page==='sanctuary')render();});
