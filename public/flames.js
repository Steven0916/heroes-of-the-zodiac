/* 首頁「奧林帕斯山 · 風暴之夜」的動畫：神殿時鐘的藍色火焰、兩側不定時的閃電。
   每通過一宮點燃一簇火焰，從鐘面上的牡羊座開始順時針排列。
   在背景圖上疊一層畫布，用粒子模擬火舌，沿著圖上的閃電描出亮光。系統設定「減少動態效果」時不播放。 */
(()=>{
  // 以下座標都是 temple.webp（768×1024）上的像素位置
  const IMAGE={w:768,h:1024};
  const CLOCK={x:429,y:403,r:86};
  const FLAMES=[
    [388,317],[427,317],[465,338],[492,377],[503,422],[494,462],
    [468,488],[429,494],[388,474],[357,433],[346,383],[357,340]
  ];
  // 左右兩道閃電：每組第一條是主幹，其餘是分岔
  const BOLTS=[
    [
      [[115,506],[106,520],[106,530],[111,541],[105,553],[98,561],[99,574],[105,586],[106,594],[103,603],[104,606],[96,618],[96,623]],
      [[106,524],[100,525],[83,533],[66,546],[61,555]],
      [[98,564],[83,576],[70,584]],
      [[111,541],[121,546],[123,558],[128,570]]
    ],
    [
      [[632,489],[628,500],[634,513],[635,526],[626,538],[625,550],[618,563],[619,571],[628,585],[624,600],[624,611],[627,616]],
      [[635,525],[644,533],[645,543],[651,553],[660,568]],
      [[629,507],[618,510],[603,514],[598,523],[584,531]]
    ]
  ];
  // 記住上次看到幾簇，新點燃的那幾簇才播放點火效果
  const SEEN='heroes-of-the-zodiac-flames';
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

  const sky=sprite([[0,'rgba(225,235,255,.85)'],[.4,'rgba(160,190,255,.35)'],[1,'rgba(120,150,255,0)']]);

  // 一次落雷最多閃兩下，間隔至少 3 秒，避免刺眼
  function newStrike(now,previous){
    // 多半左右輪流，偶爾同一側再打一次
    const side=previous&&Math.random()<.75?1-previous.side:Math.floor(random(0,2));
    return {
      side,
      at:now+(previous?random(3,8):random(.8,2)),
      second:Math.random()<.7?random(.34,.45):0,
      power:random(.75,1),
      // 每次抖動一點，看起來不會每道都一樣
      paths:BOLTS[side].map(path=>path.map(([x,y],i)=>i?[x+random(-1.3,1.3),y+random(-1,1)]:[x,y]))
    };
  }
  // 亮度：瞬間亮起再快速暗下
  function brightness(s,age){
    const pulse=(begin,peak)=>age<begin?0:peak*Math.exp(-(age-begin)*8.5);
    return s.power*Math.min(1,pulse(0,1)+(s.second?pulse(s.second,.75):0));
  }

  function start(figure){
    if(figure.querySelector('.flame-canvas'))return;
    const canvas=document.createElement('canvas');
    canvas.className='flame-canvas';
    canvas.setAttribute('aria-hidden','true');
    figure.prepend(canvas);
    const g=canvas.getContext('2d');
    // FLAMES[1] 在牡羊座旁，依序往後就是黃道順序
    const lit=Math.max(0,Math.min(12,state.completed));
    let seen=lit;
    try{
      seen=Math.min(lit,Number(localStorage.getItem(SEEN))||0);
      localStorage.setItem(SEEN,lit);
    }catch{}
    const born=performance.now()/1000;
    const flames=Array.from({length:lit},(_,i)=>{
      const [x,y]=FLAMES[(i+1)%12];
      const igniteAt=i<seen||reduced.matches?0:born+.8+(i-seen)*.45;
      return {x,y,igniteAt,phase:random(0,100),wait:0,particles:[]};
    });
    figure.setAttribute('aria-label','雷雲籠罩的古希臘星空神殿，星象盤上已點燃 '+lit+' / 12 道星火');
    const sparks=[];
    let strike=null;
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

    function lightning(t){
      strike??=newStrike(t,null);
      const age=t-strike.at;
      if(age>.9){strike=newStrike(t,strike);return;}
      if(age<0)return;
      const light=brightness(strike,age);
      const [x,y]=strike.paths[0][0];
      // 整片天空微微發亮，落雷那一側的雲層最亮
      g.globalAlpha=.11*light;
      g.fillStyle='#bfd2ff';
      g.fillRect(0,0,IMAGE.w,IMAGE.h);
      draw(sky,x,y+8,230,150,.75*light);
      draw(sky,x,y+65,120,210,.4*light);
      g.lineCap='round';g.lineJoin='round';
      strike.paths.forEach((path,i)=>{
        const thin=i?.55:1;
        // 由寬而淡疊到細而亮，做出光暈
        for(const [lineWidth,color,alpha] of [[11,'#6f8dff',.2],[5,'#a9c4ff',.5],[1.7,'#ffffff',1]]){
          g.globalAlpha=alpha*light*(i?.8:1);
          g.strokeStyle=color;g.lineWidth=lineWidth*thin;
          g.beginPath();
          path.forEach(([px,py],n)=>n?g.lineTo(px,py):g.moveTo(px,py));
          g.stroke();
        }
      });
    }

    function frame(now){
      if(!canvas.isConnected)return;
      if(!reduced.matches)requestAnimationFrame(frame);
      paint(Math.min((now-last)/1000,.05),now);
    }

    function paint(dt,now){
      const t=now/1000;
      last=now;
      if(figure.clientWidth!==width||figure.clientHeight!==height)fit();
      g.setTransform(1,0,0,1,0,0);
      g.clearRect(0,0,canvas.width,canvas.height);
      g.setTransform(view.scale,0,0,view.scale,view.x,view.y);
      g.globalCompositeOperation='lighter';

      if(!reduced.matches)lightning(t);
      // 整個鐘面映著火光，緩緩起伏
      const burning=flames.filter(f=>t>=f.igniteAt).length;
      if(burning)draw(halo,CLOCK.x,CLOCK.y,CLOCK.r*3,CLOCK.r*3,(.2+.07*Math.sin(t*1.7)+.04*Math.sin(t*4.3))*burning/12);
      // 風：所有火焰一起偏向同一邊
      const wind=Math.sin(t*.8)*5+Math.sin(t*2.1)*2.5;

      for(const f of flames){
        if(t<f.igniteAt)continue;
        // 剛點燃時爆出一圈亮光
        const fresh=f.igniteAt?Math.max(0,1-(t-f.igniteAt)/1.2):0;
        if(fresh)draw(halo,f.x,f.y-4,60+90*(1-fresh),60+90*(1-fresh),fresh);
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
    if(reduced.matches){
      // 減少動態效果：只畫一張靜止的火焰
      const once=()=>{
        flames.forEach(f=>f.particles.length=0);
        fit();
        const base=performance.now();
        for(let i=0;i<30;i++){
          g.setTransform(1,0,0,1,0,0);
          paint(.03,base+i*30);
        }
      };
      once();
      new ResizeObserver(once).observe(figure);
      return;
    }
    requestAnimationFrame(now=>{last=now;frame(now);});
  }

  function mount(){
    const figure=document.querySelector('.hero .temple-frame');
    if(figure)start(figure);
  }
  document.addEventListener('zodiac:rendered',mount);
  mount();
})();
