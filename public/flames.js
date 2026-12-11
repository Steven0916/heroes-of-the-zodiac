/* 首頁「奧林帕斯山 · 風暴之夜」神殿時鐘上的藍色火焰動畫。
   在背景圖上疊一層畫布，用粒子模擬火舌。系統設定「減少動態效果」時不播放。 */
(()=>{
  // 以下座標都是 temple.webp（768×1024）上的像素位置
  const IMAGE={w:768,h:1024};
  const CLOCK={x:429,y:403,r:86};
  const FLAMES=[
    [388,317],[427,317],[465,338],[492,377],[503,422],[494,462],
    [468,488],[429,494],[388,474],[357,433],[346,383],[357,340]
  ];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const random=(min,max)=>min+Math.random()*(max-min);

  // 先畫好柔邊光點，每一格畫面只要貼圖，平板也跑得動
  function sprite(stops){
    const c=document.createElement('canvas');
    c.width=c.height=64;
    const g=c.getContext('2d'),fill=g.createRadialGradient(32,32,0,32,32,32);
    stops.forEach(([at,color])=>fill.addColorStop(at,color));
    g.fillStyle=fill;g.fillRect(0,0,64,64);
    return c;
  }
  const core=sprite([[0,'rgba(255,255,255,1)'],[.35,'rgba(190,240,255,.75)'],[1,'rgba(90,190,255,0)']]);
  const body=sprite([[0,'rgba(120,215,255,.9)'],[.5,'rgba(40,140,255,.4)'],[1,'rgba(20,90,255,0)']]);
  const tip=sprite([[0,'rgba(110,110,255,.65)'],[.55,'rgba(70,50,220,.25)'],[1,'rgba(50,30,180,0)']]);
  const halo=sprite([[0,'rgba(80,175,255,.55)'],[.4,'rgba(40,120,255,.2)'],[1,'rgba(20,80,255,0)']]);

  function start(figure){
    if(figure.querySelector('.flame-canvas'))return;
    const canvas=document.createElement('canvas');
    canvas.className='flame-canvas';
    canvas.setAttribute('aria-hidden','true');
    figure.prepend(canvas);
    const g=canvas.getContext('2d');
    const flames=FLAMES.map(([x,y])=>({x,y,phase:random(0,100),wait:0,particles:[]}));
    const sparks=[];
    let last=0,width=0,height=0,view={scale:1,x:0,y:0};

    // 算出背景圖（cover）實際畫在哪裡，火焰才能對準
    function fit(){
      width=figure.clientWidth;height=figure.clientHeight;
      const ratio=Math.min(window.devicePixelRatio||1,2);
      canvas.width=width*ratio;canvas.height=height*ratio;
      const scale=Math.max(width/IMAGE.w,height/IMAGE.h);
      const [px,py]=getComputedStyle(figure).backgroundPosition.split(' ').map(v=>parseFloat(v)/100);
      view={scale:scale*ratio,x:(width-IMAGE.w*scale)*px*ratio,y:(height-IMAGE.h*scale)*py*ratio};
    }

    function draw(img,x,y,w,h,alpha){
      g.globalAlpha=Math.max(0,Math.min(1,alpha));
      g.drawImage(img,x-w/2,y-h/2,w,h);
    }

    function frame(now){
      if(!canvas.isConnected)return;
      requestAnimationFrame(frame);
      const dt=Math.min((now-last)/1000,.05),t=now/1000;
      last=now;
      if(figure.clientWidth!==width||figure.clientHeight!==height)fit();
      g.setTransform(1,0,0,1,0,0);
      g.clearRect(0,0,canvas.width,canvas.height);
      g.setTransform(view.scale,0,0,view.scale,view.x,view.y);
      g.globalCompositeOperation='lighter';

      // 整個鐘面映著火光，緩緩起伏
      draw(halo,CLOCK.x,CLOCK.y,CLOCK.r*3,CLOCK.r*3,.2+.07*Math.sin(t*1.7)+.04*Math.sin(t*4.3));
      // 風：所有火焰一起偏向同一邊
      const wind=Math.sin(t*.8)*5+Math.sin(t*2.1)*2.5;

      for(const f of flames){
        const flicker=.78+.13*Math.sin(t*11+f.phase)+.09*Math.sin(t*23+f.phase*2.7);
        draw(halo,f.x,f.y-4,46*flicker,50*flicker,.75*flicker);

        f.wait-=dt;
        while(f.wait<=0){
          f.wait+=.022;
          f.particles.push({
            x:f.x+random(-3.2,3.2),y:f.y+random(-1,2.5),
            vx:random(-3,3),vy:random(-48,-26),
            age:0,life:random(.42,.85),size:random(7,12.5),seed:random(0,6.3)
          });
        }
        for(let i=f.particles.length-1;i>=0;i--){
          const p=f.particles[i];
          p.age+=dt;
          const k=p.age/p.life;
          if(k>=1){f.particles.splice(i,1);continue;}
          // 越往上越往中間收，同時左右扭動，形成火舌的形狀
          p.vx+=((f.x-p.x)*9+wind*1.6+Math.sin(t*13+p.seed)*26)*dt;
          p.x+=p.vx*dt;
          p.y+=p.vy*dt*(1+k*.7);
          const size=p.size*(1-k*.72);
          const img=k<.25?core:k<.65?body:tip;
          draw(img,p.x,p.y,size,size*2,(1-k)*.75*flicker+.06);
        }
        // 火焰根部的白熱核心
        draw(core,f.x+Math.sin(t*9+f.phase)*.7,f.y,8*flicker,12*flicker,.75);

        if(Math.random()<dt*.7)sparks.push({x:f.x,y:f.y-8,vx:random(-7,7),vy:random(-30,-14),age:0,life:random(.8,1.7)});
      }

      for(let i=sparks.length-1;i>=0;i--){
        const s=sparks[i];
        s.age+=dt;
        if(s.age>=s.life){sparks.splice(i,1);continue;}
        s.vx+=(wind*2+random(-30,30))*dt;
        s.x+=s.vx*dt;s.y+=s.vy*dt;
        draw(core,s.x,s.y,3.2,3.2,1-s.age/s.life);
      }
    }
    fit();
    requestAnimationFrame(now=>{last=now;frame(now);});
  }

  function mount(){
    const figure=document.querySelector('.hero .temple-frame');
    if(figure&&!reduced.matches)start(figure);
  }
  document.addEventListener('zodiac:rendered',mount);
  mount();
})();
