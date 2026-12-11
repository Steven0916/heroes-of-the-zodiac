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
