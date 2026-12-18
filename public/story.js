/* 故事時間：不再一句一句按「下一句」，而是像聊天一樣和宮殿裡的角色對話。
   角色用立體偏轉的方式站在舞台上（滑鼠、手指移動時會轉頭，說話時會輕輕晃動），
   對話一句一句打出來，你可以選擇怎麼回答。 */
(()=>{
  // 每一句都有兩種回答可以選，選哪個都會繼續故事
  const REPLIES=[['哇，是真的嗎？','然後呢？'],['好特別喔！','再多告訴我！'],['我也想知道！','後來怎麼了？'],['原來是這樣～','太神奇了！'],['我聽懂了！','繼續說吧！'],['好有趣！','我記住了！']];
  const picked={};
  const options=(u,k)=>REPLIES[(u.i+k)%REPLIES.length];
  const reply=(u,k)=>picked[u.i+':'+k]??options(u,k)[0];

  window.storyView=function(u){
    const n=chapter.line,last=u.dialogue.length-1,more=options(u,n);
    const log=u.dialogue.slice(0,n+1).map((line,k)=>
      '<div class="bubble npc'+(k===n?' newest':'')+'"><small>'+escapeHtml(u.speaker)+'</small><p class="say" data-full="'+escapeHtml(line)+'">'+line+'</p></div>'+
      (k<n?'<div class="bubble me"><p>'+reply(u,k)+'</p>'+avatar(state.avatar)+'</div>':'')).join('');
    const buttons=n===last?button('learn','我記住了！去看星星','gold'):
      '<button class="btn gold" type="button" data-reply="0">'+more[0]+'</button><button class="btn" type="button" data-reply="1">'+more[1]+'</button>';
    return '<div class="island-grid chat-grid">'+
      '<aside class="chat-stage" style="--palace-tone:'+u.color+'"><div class="stage3d" aria-label="'+escapeHtml(u.figure)+'站在舞台上"><div class="plate"></div><div class="floor"></div><div class="sway"><div class="actor">'+art(u)+'<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i></div></div></div><p class="stage-name">'+escapeHtml(u.speaker)+'</p></aside>'+
      '<section class="panel chat-panel"><p class="eyebrow">故事時間 · 希臘神話</p><div class="chat-log" role="log" aria-live="polite" aria-label="和'+escapeHtml(u.speaker)+'的對話">'+log+'</div>'+
      '<div class="chat-replies">'+buttons+'</div>'+
      '<div class="actions">'+read(u.dialogue[n])+readAll(u)+(n===last?'':button('learn','直接去看星星','quiet'))+'</div>'+
      (n===last?'<p class="sub story-note">'+u.takeaway+'</p>':'')+'</section></div>';
  };

  // 選擇回答：記下你選的，再進到下一句
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-reply]');
    if(!b||page!=='island'||chapter.stage!==1)return;
    const u=islands[current];
    picked[u.i+':'+chapter.line]=options(u,chapter.line)[Number(b.dataset.reply)];
    sceneActions.nextLine();
  });

  // 對話一個字一個字打出來；點一下對話框會直接顯示完
  let typer=null;
  function afterRender(){
    clearInterval(typer);
    const say=document.querySelector('#islandContent .bubble.newest .say'),log=document.querySelector('.chat-log');
    if(!say||!log)return;
    const stick=()=>{log.scrollTop=log.scrollHeight;};
    stick();
    if(calmMotion())return;
    const stage=document.querySelector('.stage3d'),full=say.dataset.full;
    let i=0;
    const finish=()=>{clearInterval(typer);say.textContent=full;stage?.classList.remove('talking');stick();};
    say.textContent='';
    stage?.classList.add('talking');
    typer=setInterval(()=>{
      if(!say.isConnected){clearInterval(typer);return;}
      say.textContent=full.slice(0,++i);stick();
      if(i>=full.length)finish();
    },38);
    say.closest('.bubble').addEventListener('click',finish,{once:true});
  }
  const original=window.updateIsland;
  window.updateIsland=function(...args){original.apply(this,args);afterRender();};
  document.addEventListener('zodiac:rendered',afterRender);

  // 角色會跟著游標或手指轉頭
  const tilt=e=>{
    const stage=e.target.closest?.('.chat-grid')&&document.querySelector('.stage3d');
    if(!stage||calmMotion())return;
    const box=stage.getBoundingClientRect();
    const dx=Math.max(-1,Math.min(1,(e.clientX-box.left-box.width/2)/(innerWidth/2)));
    const dy=Math.max(-1,Math.min(1,(e.clientY-box.top-box.height/2)/(innerHeight/2)));
    stage.style.setProperty('--ry',(dx*16).toFixed(1)+'deg');
    stage.style.setProperty('--rx',(-dy*10).toFixed(1)+'deg');
  };
  document.addEventListener('pointermove',tilt);
})();
