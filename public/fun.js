/* 讓遊戲更好玩：答對時貓頭鷹歡呼加彩帶，答錯時溫柔打氣，過關時大慶祝。只加畫面，不改計分。 */
(()=>{
  const CHEERS=['太厲害了！','答對啦！','好眼力！','就是這顆！','讚啦！','你是找星高手！'];
  const COMBO=['連續答對！','手感正好！','停不下來啦！'];
  const OOPS=['差一點點！','沒關係，再猜一次！','這顆在跟你玩捉迷藏～','快找到了！'];
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  let streak=0,bubbleTimer;

  function cheer(text,kind){
    document.querySelector('.cheer')?.remove();
    clearTimeout(bubbleTimer);
    const el=document.createElement('div');
    el.className='cheer '+kind;
    el.setAttribute('aria-hidden','true');
    el.innerHTML=owl()+'<b>'+text+'</b>';
    document.body.append(el);
    bubbleTimer=setTimeout(()=>el.remove(),1500);
  }

  const COLORS=['#ffd466','#ff8a5c','#7fd8ff','#b69cff','#8ee6a0','#ff9ccf'];
  const SHAPES=['★','●','✦','■'];
  function confetti(count,fromY,reach){
    if(calmMotion())return;
    for(let i=0;i<count;i++){
      const bit=document.createElement('i');
      bit.className='confetti';
      bit.setAttribute('aria-hidden','true');
      bit.textContent=SHAPES[i%SHAPES.length];
      bit.style.color=COLORS[i%COLORS.length];
      document.body.append(bit);
      const x=innerWidth/2,y=innerHeight*fromY;
      const dx=(Math.random()-.5)*Math.min(innerWidth,900)*.95,up=-60-Math.random()*reach;
      bit.animate([
        {transform:'translate('+x+'px,'+y+'px) scale(.3) rotate(0deg)',opacity:1},
        {transform:'translate('+(x+dx*.7)+'px,'+(y+up)+'px) scale(1.2) rotate(200deg)',opacity:1,offset:.4},
        {transform:'translate('+(x+dx)+'px,'+(y+up+260)+'px) scale(.9) rotate(460deg)',opacity:0}
      ],{duration:900+Math.random()*500,easing:'cubic-bezier(.25,.6,.5,1)',fill:'both'}).onfinish=()=>bit.remove();
    }
  }

  // 作答時遊戲會呼叫音效，順便接上畫面回饋
  const sound=voyageAudio.answer;
  voyageAudio.answer=(kind,...rest)=>{
    sound.call(voyageAudio,kind,...rest);
    if(kind==='wrong'){streak=0;cheer(pick(OOPS),'oops');return;}
    streak++;
    if(kind==='solved'){cheer('整題解開！🎉','win');confetti(34,.55,260);}
    else{cheer(streak>=3?pick(COMBO):pick(CHEERS),'yay');confetti(10,.5,150);}
  };

  // 走到過關畫面時放一次大彩帶
  let celebrated=false;
  document.addEventListener('zodiac:rendered',()=>{
    const reward=page==='island'&&chapter?.stage===4;
    if(reward&&!celebrated){
      cheer('過關啦！你太棒了！','win');
      confetti(60,.6,420);
    }
    celebrated=reward;
  });
})();
