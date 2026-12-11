/* 作答後如果提示或「下一關」按鈕在畫面外，自動捲過去。 */
document.addEventListener('click',e=>{
  if(!e.target.closest?.('[data-pick]'))return;
  requestAnimationFrame(()=>{
    const next=document.querySelector('#nextPuzzle');
    const hint=document.querySelector('#islandContent .feedback');
    const target=next||(hint?.textContent.trim()?hint:null);
    if(!target)return;
    const box=target.getBoundingClientRect();
    const bottom=innerHeight-(innerWidth<=700?80:10);
    if(box.bottom>bottom||box.top<0){
      const calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({top:box.bottom-bottom+16,behavior:calm?'auto':'smooth'});
    }
  });
});

/* 頂端的「設定」選單：點按鈕開關，點旁邊或按 Esc 收起。 */
(()=>{
  const toggle=document.querySelector('#settingsToggle'),menu=document.querySelector('#settingsMenu');
  const open=show=>{menu.hidden=!show;toggle.setAttribute('aria-expanded',String(show));};
  document.addEventListener('click',e=>{
    if(e.target.closest('#settingsToggle'))open(menu.hidden);
    else if(!e.target.closest('#settingsMenu'))open(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden){open(false);toggle.focus();}
  });
})();
