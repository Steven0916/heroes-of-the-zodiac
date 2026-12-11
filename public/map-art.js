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
