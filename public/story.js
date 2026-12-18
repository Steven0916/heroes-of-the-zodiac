/* 故事時間：像對話遊戲一樣，你的角色和宮殿裡的角色面對面站著，
   對話框在畫面下方，一個字一個字打出來。點一下對話框就換下一句。 */
(()=>{
  window.storyView=function(u){
    const n=chapter.line,last=u.dialogue.length-1;
    return '<div class="vn" style="--palace-tone:'+u.color+'">'+
      '<div class="vn-stage" aria-label="你和'+escapeHtml(u.speaker)+'面對面">'+
        '<div class="vn-actor player"><div class="fig"><div class="frame" role="img" aria-label="你的角色">'+potteryHero(state.avatar)+'</div><span class="drop"></span></div><p class="nametag">'+escapeHtml(name())+'</p></div>'+
        '<div class="vn-actor npc"><div class="fig">'+art(u)+'<span class="drop"></span></div><p class="nametag">'+escapeHtml(u.speaker)+'</p></div>'+
        '<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i>'+
      '</div>'+
      '<section class="vn-box" role="log" aria-live="polite" tabindex="0"><p class="vn-name">'+escapeHtml(u.speaker)+'</p>'+
        '<p class="say" data-full="'+escapeHtml(u.dialogue[n])+'">'+u.dialogue[n]+'</p>'+
        '<div class="vn-replies">'+(n===last?button('learn','我記住了！去看星星','gold'):'<p class="vn-hint">點一下對話框，繼續聽故事 ▶</p>')+'</div>'+
        '<div class="vn-tools">'+read(u.dialogue[n])+readAll(u)+(n===last?'':button('learn','直接去看星星','quiet'))+'</div>'+
        (n===last?'<p class="sub story-note">'+u.takeaway+'</p>':'')+
      '</section></div>';
  };

  // 對話一個字一個字打出來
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

  // 點對話框：還在打字就顯示完整句，打完了就換下一句（最後一句要按「我記住了」才會往下）
  function advance(){
    if(page!=='island'||chapter.stage!==1)return;
    if(finishNow){finishNow();return;}
    if(chapter.line<islands[current].dialogue.length-1)sceneActions.nextLine();
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest?.('.vn-box')||e.target.closest('button'))return;
    advance();
  });
  document.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('vn-box')){e.preventDefault();advance();}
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
