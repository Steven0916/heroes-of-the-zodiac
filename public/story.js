/* 故事時間：像對話遊戲一樣，你的角色和宮殿裡的角色面對面站著，
   對話框在畫面下方，一個字一個字打出來。每一句可以選擇怎麼回答，你的回答會從你的角色口中說出來。 */
(()=>{
  const REPLIES=[['哇，是真的嗎？','然後呢？'],['好特別喔！','再多告訴我！'],['我也想知道！','後來怎麼了？'],['原來是這樣～','太神奇了！'],['我聽懂了！','繼續說吧！'],['好有趣！','我記住了！']];
  const options=(u,k)=>REPLIES[(u.i+k)%REPLIES.length];
  let waiting=false;

  window.storyView=function(u){
    const n=chapter.line,last=u.dialogue.length-1,more=options(u,n);
    const buttons=n===last?button('learn','我記住了！去看星星','gold'):
      '<button class="btn gold" type="button" data-reply="0">'+more[0]+'</button><button class="btn" type="button" data-reply="1">'+more[1]+'</button>';
    return '<div class="vn" style="--palace-tone:'+u.color+'">'+
      '<div class="vn-stage" aria-label="你和'+escapeHtml(u.speaker)+'面對面">'+
        '<div class="vn-actor player"><div class="fig"><div class="frame" role="img" aria-label="你的角色">'+potteryHero(state.avatar)+'</div><span class="drop"></span></div><p class="nametag">'+escapeHtml(name())+'</p></div>'+
        '<div class="vn-actor npc"><div class="fig">'+art(u)+'<span class="drop"></span></div><p class="nametag">'+escapeHtml(u.speaker)+'</p></div>'+
        '<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i>'+
      '</div>'+
      '<section class="vn-box" role="log" aria-live="polite"><p class="vn-name">'+escapeHtml(u.speaker)+'</p>'+
        '<p class="say" data-full="'+escapeHtml(u.dialogue[n])+'">'+u.dialogue[n]+'</p>'+
        '<div class="vn-replies">'+buttons+'</div>'+
        '<div class="vn-tools">'+read(u.dialogue[n])+readAll(u)+(n===last?'':button('learn','直接去看星星','quiet'))+'</div>'+
        (n===last?'<p class="sub story-note">'+u.takeaway+'</p>':'')+
      '</section></div>';
  };

  // 選擇回答：先讓你的角色把話說出來，再換宮殿角色接著說
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-reply]');
    if(!b||page!=='island'||chapter.stage!==1||waiting)return;
    const u=islands[current],text=options(u,chapter.line)[Number(b.dataset.reply)];
    const box=document.querySelector('.vn-box'),stage=document.querySelector('.vn-stage');
    if(!box||calmMotion()){sceneActions.nextLine();return;}
    waiting=true;clearInterval(typer);
    box.classList.add('replying');box.classList.remove('typing');
    box.querySelector('.vn-name').textContent=name();
    box.querySelector('.say').textContent=text;
    stage.classList.add('hero-speaking');
    stage.querySelector('.vn-actor.npc').classList.remove('talking');
    stage.querySelector('.vn-actor.player').classList.add('talking');
    setTimeout(()=>{waiting=false;if(page==='island'&&chapter.stage===1)sceneActions.nextLine();},1000);
  });

  // 對話一個字一個字打出來；點一下對話框會直接顯示完
  let typer=null,finishNow=null;
  function afterRender(){
    clearInterval(typer);finishNow=null;
    const box=document.querySelector('#islandContent .vn-box'),say=box?.querySelector('.say');
    // 對話框如果跑到畫面外，捲回來讓人看得到
    const r=box?.getBoundingClientRect();
    if(r&&(r.bottom>innerHeight-12||r.bottom<0))box.scrollIntoView({block:'end',behavior:'auto'});
    if(!say||calmMotion())return;
    const npc=document.querySelector('.vn-actor.npc'),full=say.dataset.full;
    let i=0;
    const finish=()=>{clearInterval(typer);say.textContent=full;box.classList.remove('typing');npc?.classList.remove('talking');finishNow=null;};
    finishNow=finish;
    say.textContent='';
    box.classList.add('typing');npc?.classList.add('talking');
    typer=setInterval(()=>{
      if(!say.isConnected){clearInterval(typer);return;}
      say.textContent=full.slice(0,++i);
      if(i>=full.length)finish();
    },38);
  }
  // 直接點對話框：還在打字就顯示完整句，打完了就換下一句（最後一句要按「我記住了」才會往下）
  document.addEventListener('click',e=>{
    const box=e.target.closest?.('.vn-box');
    if(!box||e.target.closest('button')||page!=='island'||chapter.stage!==1||waiting)return;
    if(finishNow){finishNow();return;}
    if(box.classList.contains('replying'))return;
    if(chapter.line<islands[current].dialogue.length-1)sceneActions.nextLine();
  });
  const original=window.updateIsland;
  window.updateIsland=function(...args){original.apply(this,args);afterRender();};
  document.addEventListener('zodiac:rendered',afterRender);

  // 兩個角色會跟著游標或手指微微轉向
  document.addEventListener('pointermove',e=>{
    const stage=document.querySelector('.vn-stage');
    if(!stage||calmMotion())return;
    const box=stage.getBoundingClientRect();
    const dx=Math.max(-1,Math.min(1,(e.clientX-box.left-box.width/2)/(innerWidth/2)));
    const dy=Math.max(-1,Math.min(1,(e.clientY-box.top-box.height/2)/(innerHeight/2)));
    stage.style.setProperty('--ry',(dx*14).toFixed(1)+'deg');
    stage.style.setProperty('--rx',(-dy*8).toFixed(1)+'deg');
  });
})();
