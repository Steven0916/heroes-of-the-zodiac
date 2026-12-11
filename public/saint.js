/* 熱血過場：過關時的「燃燒小宇宙」特寫。點一下可以跳過。 */
function cosmosBurst(u,done){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){done();return;}
  const layer=document.createElement('button');
  layer.type='button';
  layer.className='cosmos-burst';
  layer.setAttribute('aria-label','過場動畫，點一下跳過');
  layer.style.setProperty('--aura',heroLooks[state.avatar]?.aura||'#6fc8ff');
  layer.innerHTML='<span class="burst-lines" aria-hidden="true"></span>'+
    '<span class="burst-sign" aria-hidden="true">'+u.symbol+'︎</span>'+
    '<span class="burst-hero" aria-hidden="true">'+heroSvg(state.avatar)+'</span>'+
    '<span class="burst-words"><b>燃燒吧！小宇宙</b><strong>'+u.name+'星鎧・覺醒</strong></span>';
  let finished=false;
  const finish=()=>{
    if(finished)return;
    finished=true;
    clearTimeout(timer);
    layer.remove();
    done();
  };
  const timer=setTimeout(finish,2300);
  layer.onclick=e=>{e.stopPropagation();finish();};
  document.body.append(layer);
  layer.focus({preventScroll:true});
}
