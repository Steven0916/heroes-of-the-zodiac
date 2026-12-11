/* 射手座的淡描圖，以及星空圖的裝飾（銀河、細星、亮星光芒、地平線山影、古銅刻度圈）。 */

/* ── 射手座：在星星後面淡淡描出拉弓的射手。座標對應 star-data.js 的星點 ── */
function figureSketch(u){
  if(u.name!=='射手座')return '';
  return '<svg class="figure-sketch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
    // 尾巴
    '<path class="body" d="M14 60C8 55 3 59 3 67C3 73 5 78 2 84C8 81 10 75 9 70C9 66 11 64 14 65Z"/>'+
    // 遠側的兩條腿
    '<path class="far" d="M19 70C18 75 21 79 19 84L20 89H23L22.5 84C25 79 24 75 25 71ZM39 71C42 75 41 80 37 83L34 87L37 89L40 85C46 81 47 75 44 69Z"/>'+
    // 馬身與近側的腿
    '<path class="body" d="M31 55C25 57 19 55 15 59C11 63 11 69 14 72C14 77 9 80 11 85L12 91H15.5L15 85C14.500 82 19 79 20.500 74C24 76 31 76 37 73C40 76 45 78 49 76L51 82L54 81L52.500 74C50 71 47 71 45.500 69C48 65 48 60 45 56Z"/>'+
    // 上半身：腰、胸、肩
    '<path class="body" d="M31 55C32 49 28 44 29.500 39C30.500 35.500 32.500 34 33 33.500L33 30H37.500L38 33.500C42 34 45 37 44 41C42.500 46 43 51 45 56C40 59 35 58 31 55Z"/>'+
    // 頭、飛揚的頭髮和桂冠
    '<path class="body" d="M35.500 15.500C39 15.500 40.500 19 40 22L41.500 24.500L39.800 25C39.800 29 37.500 31 35 30.500C31.500 30 30 27 30 23C26 24 24 22 23 19C26 20 27 18 29 17C31 15 33 15.500 35.500 15.500Z"/>'+
    '<path class="laurel" d="M30 20C33 17 37 17 40 19"/>'+
    // 拉弓的兩隻手臂
    '<path class="arm" d="M41 38C48 42 56 50 63.800 54.600M33 39C28 44 27 48 30 50C34 52 39 53 44 54"/>'+
    // 弓、弓弦、箭
    '<path class="bow" d="M69.8 11.2C58 20 55 29 58.1 32.8C60 41 68 46 67 55C67 65 59 70 61.2 77.2C62 83 63 87 66.6 89"/>'+
    '<path class="string" d="M69.8 11.2L44 54L66.6 89"/>'+
    '<path class="shaft" d="M41 53.6L76.3 57.6"/>'+
    '<path class="head" d="M80.5 58.1L73.5 53.4L74.3 61.6Z"/>'+
    '<path class="feather" d="M41 53.6L37 49.5M41 53.6L36.6 57.6M44 54L40 50M44 54L39.8 58"/>'+
    '</svg><span class="sketch-label" style="left:79%;top:20%" aria-hidden="true">弓</span><span class="sketch-label" style="left:87%;top:58%" aria-hidden="true">箭</span><span class="sketch-label" style="left:13%;top:26%" aria-hidden="true">射手</span>';
}

/* ── 星空圖裝飾 ── */
const skyDecor=(()=>{
  const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI,n=v=>v.toFixed(1);
  // 銀道座標換成赤經、赤緯
  function galactic(l,b){
    const g=rad(27.128),x=rad(122.932-l),B=rad(b);
    const dec=Math.asin(Math.sin(g)*Math.sin(B)+Math.cos(g)*Math.cos(B)*Math.cos(x));
    const ra=192.859+deg(Math.atan2(Math.cos(B)*Math.sin(x),Math.cos(g)*Math.sin(B)-Math.sin(g)*Math.cos(B)*Math.cos(x)));
    return [(ra+360)%360,deg(dec)];
  }
  let seed=23;
  const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  // 滿天細星只算一次：一部分平均分布，一部分擠在銀河裡
  const dust=[
    Array.from({length:700},()=>[rnd()*360,deg(Math.asin(rnd()*2-1))]),
    Array.from({length:900},()=>{
      const l=rnd()<.4?(rnd()*100-50+360)%360:rnd()*360;
      return galactic(l,(rnd()+rnd()+rnd()-1.5)*11);
    })
  ];
  // 銀河：沿著銀道畫一串柔邊光團，靠近射手座的銀河中心最亮
  const band=[];
  for(let l=0;l<360;l+=4){
    const core=Math.pow((1+Math.cos(rad(l)))/2,3);
    band.push([...galactic(l,(rnd()-.5)*4),17+core*17+rnd()*6,.2+core*.34]);
    if(l%8===0)band.push([...galactic(l,(rnd()-.5)*14),9+rnd()*9,.16+core*.25]);
  }

  const defs=
    '<radialGradient id="domeSky"><stop offset="0" stop-color="#050b22"/><stop offset=".55" stop-color="#0b1a42"/><stop offset=".86" stop-color="#1c336b"/><stop offset="1" stop-color="#4a4f86"/></radialGradient>'+
    '<radialGradient id="milkyGlow"><stop offset="0" stop-color="#cdd6ff" stop-opacity=".75"/><stop offset=".5" stop-color="#9a9fe0" stop-opacity=".32"/><stop offset="1" stop-color="#8a7fd0" stop-opacity="0"/></radialGradient>'+
    ['#bcd4ff','#ffffff','#ffe3a6','#ffb385'].map((c,i)=>'<radialGradient id="starHalo'+i+'"><stop offset="0" stop-color="'+c+'" stop-opacity=".9"/><stop offset=".3" stop-color="'+c+'" stop-opacity=".35"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>').join('')+
    '<linearGradient id="bronzeRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf0cf"/><stop offset=".35" stop-color="#b08d57"/><stop offset=".65" stop-color="#f1dcaa"/><stop offset="1" stop-color="#8a6a38"/></linearGradient>';

  // 畫在星星下面：銀河和細星
  function back(place,R){
    const glow=band.map(([a,d,r,o])=>{
      const p=place(a,d);
      return p.alt>-4?'<circle cx="'+n(p.x)+'" cy="'+n(p.y)+'" r="'+n(r)+'" fill="url(#milkyGlow)" opacity="'+o.toFixed(2)+'"/>':'';
    }).join('');
    const fine=dust.map((list,k)=>'<path class="dust d'+k+'" d="'+list.map(([a,d])=>{
      const p=place(a,d);
      return p.alt>1?'M'+n(p.x)+' '+n(p.y)+'h.01':'';
    }).join('')+'"/>').join('');
    return '<clipPath id="domeClip"><circle cx="200" cy="200" r="'+R+'"/></clipPath><g clip-path="url(#domeClip)">'+glow+fine+'</g>';
  }
  // 亮星的光暈和十字光芒
  function shine(p,mag,bv,i){
    if(mag>2.4)return '';
    const tone=bv<0?0:bv>1.2?3:bv>.7?2:1,r=(2.6-mag)*3.2+5;
    const spike=mag<1.3?'<path class="spike" d="M'+n(p.x-r*1.15)+' '+n(p.y)+'H'+n(p.x+r*1.15)+'M'+n(p.x)+' '+n(p.y-r*1.15)+'V'+n(p.y+r*1.15)+'"/>':'';
    return '<g class="halo" style="--wait:-'+((i*.37)%3).toFixed(2)+'s"><circle cx="'+n(p.x)+'" cy="'+n(p.y)+'" r="'+n(r)+'" fill="url(#starHalo'+tone+')"/>'+spike+'</g>';
  }
  // 最外圈：地平線的山影、古銅圈和刻度
  function rim(R){
    const edge=[];
    for(let a=0;a<360;a+=2.5){
      const t=rad(a),h=2+Math.abs(Math.sin(a*.071)*3+Math.sin(a*.23+1)*1.8)+(Math.round(a/2.5)%9===0?2.5:0);
      edge.push(n(200+Math.cos(t)*(R-h))+' '+n(200+Math.sin(t)*(R-h)));
    }
    let ticks='';
    for(let a=0;a<360;a+=7.5){
      const t=rad(a),long=a%45===0?7:3.5;
      ticks+='M'+n(200+Math.cos(t)*(R+2))+' '+n(200+Math.sin(t)*(R+2))+'L'+n(200+Math.cos(t)*(R+2+long))+' '+n(200+Math.sin(t)*(R+2+long));
    }
    return '<path class="horizon-hills" fill-rule="evenodd" d="M'+(200+R)+' 200A'+R+' '+R+' 0 1 1 '+(200-R)+' 200A'+R+' '+R+' 0 1 1 '+(200+R)+' 200ZM'+edge.join('L')+'Z"/>'+
      '<circle class="rim-outer" cx="200" cy="200" r="'+(R+10)+'"/><circle class="rim-inner" cx="200" cy="200" r="'+(R+1)+'"/><path class="rim-ticks" d="'+ticks+'"/>';
  }

  // 星空圖上的射手座和宮殿星圖用同一組連線
  const SGR=[[[271.45,-30.42],[275.25,-29.83]],[[271.45,-30.42],[276.04,-34.38]],[[275.25,-29.83],[276.04,-34.38]],[[276.04,-34.38],[274.41,-36.76]],[[275.25,-29.83],[276.99,-25.42]],[[276.99,-25.42],[273.44,-21.06]],[[275.25,-29.83],[281.41,-26.99]],[[276.99,-25.42],[281.41,-26.99]],[[281.41,-26.99],[285.65,-29.88]],[[276.04,-34.38],[285.65,-29.88]],[[281.41,-26.99],[283.82,-26.3]],[[283.82,-26.3],[286.74,-27.67]],[[286.74,-27.67],[285.65,-29.88]],[[283.82,-26.3],[284.43,-21.11]],[[284.43,-21.11],[287.44,-21.02]]];

  return {defs,back,shine,rim,linesOf:c=>c.id==='Sgr'?SGR:c.lines};
})();
