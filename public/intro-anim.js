/* 序章三幕的動畫：風暴中的神殿、雅典娜的委託、石階上的十二宮。
   畫面基本狀態就是「最後的樣子」；動畫從前面的樣子播到最後，所以減少動態時也看得到完整畫面。 */
(()=>{
  const rnd=(seed=>()=>(seed=(seed*16807)%2147483647)/2147483647)(7);
  const f=n=>Math.round(n*10)/10;
  const sky=(id,a,b)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  const stars=n=>{let s='';for(let i=0;i<n;i++)s+='<circle class="ia-tw" style="animation-delay:-'+f(rnd()*4)+'s" cx="'+f(rnd()*400)+'" cy="'+f(rnd()*200)+'" r="'+f(.5+rnd()*1.1)+'" fill="#fff4d6"/>';return s;};
  const mount='<path d="M0 380V300L38 270L74 292L120 236L158 262L200 206L242 258L285 228L330 270L370 246L400 268V380Z" fill="#0b1325"/><path d="M0 380V330L60 312L110 330L170 296L230 326L300 300L360 322L400 312V380Z" fill="#070d1b"/>';
  function temple(x,y,s,glow){
    let c='';for(let i=0;i<5;i++)c+='<rect x="'+(i*14)+'" y="14" width="7" height="34" fill="#1a2440"/><rect x="'+(i*14+5.5)+'" y="14" width="1.5" height="34" fill="'+glow+'" opacity=".5"/>';
    return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-6 14L33 -8L72 14Z" fill="#1d2744"/><path d="M-6 14L33 -8L72 14" fill="none" stroke="'+glow+'" stroke-width="1.2" opacity=".7"/><g transform="translate(0 0)">'+c+'</g><rect x="-8" y="48" width="82" height="6" fill="#141c34"/><rect x="-12" y="54" width="90" height="5" fill="#0f162b"/></g>';
  }
  const bolt='<polyline class="ia-bolt" points="262,0 246,42 262,50 232,112 250,118 214,176" fill="none" stroke="#e8f0ff" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><polyline class="ia-bolt" points="246,42 270,70 262,92" fill="none" stroke="#cfdcff" stroke-width="1.8" stroke-linecap="round"/>';

  function storm(){
    let rain='';for(let i=0;i<46;i++){const x=f(rnd()*460-30);rain+='<line class="ia-rain" style="animation-delay:-'+f(rnd()*1.2)+'s;animation-duration:'+f(.7+rnd()*.5)+'s" x1="'+x+'" y1="-20" x2="'+f(x-10)+'" y2="6" stroke="#a9c1e8" stroke-width="1.1"/>';}
    // 星空地圖：圓盤切成 12 片
    const cx=200,cy=122,r=64;let wedges='';
    for(let i=0;i<12;i++){
      const a0=(i*30-90)*Math.PI/180,a1=((i+1)*30-90)*Math.PI/180,am=(a0+a1)/2;
      const p=(a,rr)=>f(cx+Math.cos(a)*rr)+' '+f(cy+Math.sin(a)*rr);
      const dist=55+rnd()*50,dx=f(Math.cos(am)*dist),dy=f(Math.sin(am)*dist*.8+25+rnd()*35),rot=f((rnd()-.5)*160);
      wedges+='<g class="ia-wedge" style="--dx:'+dx+'px;--dy:'+dy+'px;--rot:'+rot+'deg;--d:'+f(2.4+i*.07)+'s"><g class="ia-float" style="animation-delay:-'+f(rnd()*3)+'s">'+
        '<path d="M'+cx+' '+cy+'L'+p(a0,r)+'A'+r+' '+r+' 0 0 1 '+p(a1,r)+'Z" fill="#d8c08a" stroke="#6e4f22" stroke-width="1.2" stroke-linejoin="round"/>'+
        '<path d="M'+cx+' '+cy+'L'+p(a0,r)+'A'+r+' '+r+' 0 0 1 '+p(a1,r)+'Z" fill="none" stroke="#fff3cc" stroke-width=".6" opacity=".6"/>'+
        '<circle cx="'+f(cx+Math.cos(am)*r*.62)+'" cy="'+f(cy+Math.sin(am)*r*.62)+'" r="3" fill="#fff6d0"/><circle class="ia-glow" cx="'+f(cx+Math.cos(am)*r*.62)+'" cy="'+f(cy+Math.sin(am)*r*.62)+'" r="9" fill="#ffd978" opacity=".45"/></g></g>';
    }
    return '<svg class="ia-svg" viewBox="0 0 400 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+sky('iaS0','#04070f','#1a2442')+'<filter id="iaB0"><feGaussianBlur stdDeviation="9"/></filter></defs>'+
      '<rect width="400" height="380" fill="url(#iaS0)"/>'+stars(26)+
      '<g filter="url(#iaB0)" opacity=".95"><ellipse class="ia-cloud a" cx="90" cy="46" rx="120" ry="30" fill="#0a0f1f"/><ellipse class="ia-cloud b" cx="300" cy="30" rx="130" ry="34" fill="#0d1428"/><ellipse class="ia-cloud a" cx="210" cy="86" rx="150" ry="26" fill="#10182f"/></g>'+
      mount+temple(167,226,.95,'#9fb8ff')+
      '<g class="ia-wedges">'+wedges+'</g>'+
      '<g class="ia-crack" fill="none" stroke="#fff6d0" stroke-width="1.6" stroke-linecap="round"><path d="M200 122L200 58M200 122L255 90M200 122L255 154M200 122L200 186M200 122L145 154M200 122L145 90"/></g>'+
      bolt+rain+'<rect class="ia-flash" width="400" height="380" fill="#dfe8ff"/></svg>';
  }

  function commission(){
    let pts='';[[60,70],[120,40],[330,60],[300,110],[90,140],[350,160],[40,200],[370,215],[150,95],[255,45],[220,150],[30,120]].forEach((p,i)=>{pts+='<g class="ia-spark" style="animation-delay:'+f(.4+i*.18)+'s"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.4" fill="#fff0c0"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="8" fill="#ffd978" opacity=".28"/></g>';});
    let rays='';for(let i=0;i<14;i++)rays+='<path d="M0 0L-7 -150L7 -150Z" transform="rotate('+(i*360/14)+')" fill="#ffe29a" opacity=".16"/>';
    return '<svg class="ia-svg" viewBox="0 0 400 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+sky('iaS1','#0a1230','#243864')+
      '<linearGradient id="iaBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9a8" stop-opacity=".05"/></linearGradient></defs>'+
      '<rect width="400" height="380" fill="url(#iaS1)"/>'+stars(34)+pts+mount+
      '<g transform="translate(200 98)"><g class="ia-rays">'+rays+'</g></g>'+
      '<polygon class="ia-beam" points="188,120 212,120 246,300 154,300" fill="url(#iaBeam)"/>'+
      '<g class="ia-coin"><circle cx="200" cy="98" r="64" fill="#ffd978" opacity=".28" class="ia-glow"/><image href="owl-coin.svg" x="150" y="48" width="100" height="100"/></g>'+
      // 旅人：披著斗篷站在山崖上，抬頭看貓頭鷹
      '<g class="ia-trav" transform="translate(200 300)"><path d="M-16 0L-9 -34Q0 -44 9 -34L16 0Z" fill="#162033" stroke="#b69a62" stroke-width="1.1"/><circle cx="0" cy="-42" r="8" fill="#1b2840" stroke="#b69a62" stroke-width="1.1"/><path d="M-5 -45Q0 -50 5 -45" fill="none" stroke="#b69a62" stroke-width="1"/><line x1="18" y1="2" x2="18" y2="-48" stroke="#8a6b34" stroke-width="2.2" stroke-linecap="round"/><circle cx="18" cy="-50" r="3" fill="#ffd978"/></g>'+
      '<g class="ia-owl"><image href="owl-coin.svg" x="-18" y="-18" width="36" height="36"/></g></svg>';
  }

  function stairs(){
    const path=[[120,334],[300,306],[100,270],[310,234],[112,198],[298,166],[132,130],[280,102],[170,78],[210,54]];
    // 沿折線取 12 個點，當作 12 座宮殿
    const seg=[],tot=path.slice(1).reduce((s,p,i)=>{const d=Math.hypot(p[0]-path[i][0],p[1]-path[i][1]);seg.push(d);return s+d;},0);
    const at=t=>{let d=t*tot,i=0;while(i<seg.length-1&&d>seg[i]){d-=seg[i];i++;}const k=Math.min(1,d/seg[i]);return [path[i][0]+(path[i+1][0]-path[i][0])*k,path[i][1]+(path[i+1][1]-path[i][1])*k];};
    const d='M'+path.map(p=>p.join(' ')).join('L');
    let nodes='';for(let i=0;i<12;i++){
      const [x,y]=at((i+.45)/12.2),delay=f(.6+i*.5);
      nodes+='<g class="ia-node" style="--d:'+delay+'s" transform="translate('+f(x)+' '+f(y)+')"><circle r="12" fill="#ffb347" opacity=".32" class="ia-glow"/><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#241b10" stroke="#e8c27a" stroke-width="1.3"/><path class="ia-flame" d="M0 -12C5 -6 6 -1 0 2C-6 -1 -5 -6 0 -12Z" fill="#ffb347" stroke="#fff0b8" stroke-width=".7" style="--d:'+delay+'s"/><text y="19" text-anchor="middle" font-size="9" fill="#ffe5a8" font-family="serif">'+(i+1)+'</text></g>';
    }
    return '<svg class="ia-svg" viewBox="0 0 400 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+sky('iaS2','#0b1430','#2b3f6c')+'</defs>'+
      '<rect width="400" height="380" fill="url(#iaS2)"/>'+stars(30)+mount+
      '<path d="'+d+'" fill="none" stroke="#3a4560" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>'+
      '<path d="'+d+'" fill="none" stroke="#8d93a3" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="2 5" opacity=".55"/>'+
      '<path class="ia-lit" pathLength="1" d="'+d+'" fill="none" stroke="#ffcf6e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>'+
      nodes+temple(180,12,.5,'#ffe29a')+'</svg>';
  }

  window.introScene=step=>[storm,commission,stairs][step]?.()||'';
})();
