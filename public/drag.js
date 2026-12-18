/* 連星星可以用手指（或滑鼠）一路拖過去：碰到下一顆就亮，拖錯也不會扣分。
   原本一顆一顆點的方式仍然可以用。 */
(()=>{
  let drag=null,quiet=0;
  const clear=()=>document.querySelectorAll('.rubber').forEach(n=>n.remove());
  function rubber(board,from,e){
    clear();
    if(!from)return;
    const r=board.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
    board.insertAdjacentHTML('beforeend','<svg class="rubber" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="'+from[0]+'" y1="'+from[1]+'" x2="'+x+'" y2="'+y+'" vector-effect="non-scaling-stroke"/></svg>');
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest?.('#board')||page!=='island'||chapter.stage!==3||chapter.work.done)return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,moved:false};
  });
  document.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<8)return;
    drag.moved=true;
    let board=document.querySelector('#board');
    if(!board||chapter.work.done){clear();return;}
    const q=puzzleFor(islands[current],chapter.puzzle);
    if(q.type!=='connect')return;
    const r=board.getBoundingClientRect(),next=q.u.points[chapter.work.step];
    if(next&&Math.hypot(e.clientX-r.left-next[0]/100*r.width,e.clientY-r.top-next[1]/100*r.height)<Math.max(30,r.width*.06)){
      pickPuzzle(chapter.work.step);
      quiet=Date.now()+400;
      board=document.querySelector('#board');
      if(!board)return;
    }
    const step=chapter.work.step;
    rubber(board,step?q.u.points[step-1]:null,e);
  });
  const end=()=>{
    if(drag?.moved)quiet=Date.now()+350;
    drag=null;clear();
  };
  document.addEventListener('pointerup',end);
  document.addEventListener('pointercancel',end);
  // 拖完放開手時，不要又算成一次點擊
  document.addEventListener('click',e=>{
    if(Date.now()<quiet){e.stopPropagation();e.preventDefault();}
  },true);
})();
