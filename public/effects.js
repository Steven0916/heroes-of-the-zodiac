/* 轉場、星光飛向羅盤、十二星火進度、「減少動態效果」開關。 */
(()=>{
  const root=document.documentElement;
  const header=document.querySelector('header');

  // ── 減少動態效果 ──
  const toggle=Object.assign(document.createElement('button'),{type:'button',id:'motionSetting',className:'utility'});
  document.querySelector('#settingsMenu').append(toggle);
  function paintToggle(){
    const calm=calmMotion();
    root.classList.toggle('calm',calm);
    toggle.textContent='減少動態效果：'+(calm?'開':'關');
    toggle.setAttribute('aria-pressed',String(calm));
  }
  toggle.addEventListener('click',()=>{
    setCalmMotion(!calmMotion());
    paintToggle();
    notice(calmMotion()?'已減少動態效果。':'已開啟動態效果。');
    // 首頁的火焰和閃電要重新建立才會套用
    if(page==='home')render();
  });
  paintToggle();

  // ── 十二顆星火沿石階亮起 ──
  const path=document.createElement('div');
  path.className='ember-path';
  path.setAttribute('role','img');
  path.innerHTML=Array.from({length:12},(_,i)=>'<span style="--n:'+i+'" aria-hidden="true"><i></i></span>').join('');
  // 上方的星火列已取消；點亮星火改在首頁神殿的時鐘上播放
  let litShown=0;
  function embers(){
    const done=Math.max(0,Math.min(12,state.completed));
    path.setAttribute('aria-label','星火進度：已點亮 '+done+' / 12');
    // 首頁不顯示；等看得到時才依序點亮
    if(page==='home')return;
    [...path.children].forEach((step,i)=>{
      const lit=i<done;
      if(lit&&!step.classList.contains('lit'))step.style.setProperty('--wait',(Math.max(0,i-litShown)*.14).toFixed(2)+'s');
      step.classList.toggle('lit',lit);
      step.classList.toggle('now',i===done);
    });
    litShown=done;
  }

  // ── 轉場：進宮時石門打開，回地圖時雲霧散開 ──
  function veil(kind,inner,time){
    document.querySelectorAll('.veil').forEach(n=>n.remove());
    const el=document.createElement('div');
    el.className='veil '+kind;
    el.setAttribute('aria-hidden','true');
    el.innerHTML=inner;
    document.body.append(el);
    setTimeout(()=>el.remove(),time);
  }
  const stoneGate=()=>{
    const tone=(typeof islands!=='undefined'&&islands[current]?.color)||'#e2c485';
    const dust=Array.from({length:matchMedia('(max-width:700px)').matches?6:12},(_,i)=>'<i class="dust" style="--x:'+(46+(i*13)%9)+'%;--dx:'+((i%2?1:-1)*(8+(i*7)%30))+'px;--d:'+((i*.045)%.3).toFixed(2)+'s;--s:'+(2+(i*3)%4)+'px"></i>').join('');
    veil('stone-gate','<span class="glow"></span><div class="door left"><b></b></div><div class="door right"><b></b></div>'+dust,900);
    const el=document.querySelector('.veil.stone-gate');if(el)el.style.setProperty('--tone',tone);
    try{voyageAudio.gate();}catch{}
  };
  const clouds=()=>veil('cloud-veil',Array.from({length:16},(_,i)=>'<i class="'+(i%2?'right':'left')+'" style="--y:'+((i*37)%104-18)+'%;--w:'+(55+(i*29)%50)+'vw;--h:'+(30+(i*17)%28)+'vh;--late:'+((i*.035)%.14).toFixed(2)+'s"></i>').join(''),850);

  // ── 取得星光：光點飛向星象羅盤 ──
  function flyLight(){
    const seen=el=>el&&el.getBoundingClientRect().width>0;
    const target=[document.querySelector('.navbar nav [data-nav=compass]'),document.querySelector('#counter')].find(seen);
    if(!target)return;
    const to=target.getBoundingClientRect();
    const tx=to.left+to.width/2,ty=to.top+to.height/2,sx=innerWidth/2,sy=innerHeight*.5;
    for(let i=0;i<18;i++){
      const dot=document.createElement('i');
      dot.className='star-mote'+(i===0?' leader':'');
      dot.setAttribute('aria-hidden','true');
      document.body.append(dot);
      const spread=i?(i%2?1:-1)*(30+(i*37)%130):0,lift=i?-40-(i*53)%120:-90;
      const flight=dot.animate([
        {transform:'translate('+sx+'px,'+sy+'px) scale(.2)',opacity:0},
        {transform:'translate('+(sx+spread)+'px,'+(sy+lift)+'px) scale(1.3)',opacity:1,offset:.35},
        {transform:'translate('+tx+'px,'+ty+'px) scale(.5)',opacity:1}
      ],{duration:1300,delay:i*55,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both'});
      flight.onfinish=()=>dot.remove();
    }
    setTimeout(()=>{
      target.classList.add('catching');
      setTimeout(()=>target.classList.remove('catching'),1100);
    },1250);
  }

  let before,count=state.completed;
  function decorate(){
    embers();
    const gained=page==='transit'&&state.completed===count+1;
    count=state.completed;
    if(before!==undefined&&page!==before&&!calmMotion()){
      if(page==='island'&&before!=='notes')stoneGate();
      else if(page==='sanctuary'&&before!=='transit')clouds();
    }
    // 橫向手機畫面矮：進地圖時捲到整張地圖看得到的位置
    if(page!==before&&page==='sanctuary'&&matchMedia('(orientation:landscape) and (max-height:500px)').matches)
      setTimeout(()=>document.querySelector('.sanctuary')?.scrollIntoView({block:'start'}),0);
    before=page;
    if(gained&&!calmMotion())flyLight();
  }
  document.addEventListener('zodiac:rendered',decorate);
  decorate();
})();
