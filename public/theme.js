/* 視覺小效果：換頁淡入、標題列下方的收集進度條。 */
(()=>{
  let shown;
  function decorate(){
    document.querySelector('header').style.setProperty('--progress',(state.completed/12*100)+'%');
    // 只在真的換頁時淡入，同一頁更新內容不重播
    if(page!==shown){
      shown=page;
      main.firstElementChild?.classList.add('page-enter');
    }
  }
  document.addEventListener('zodiac:rendered',decorate);
  decorate();
})();
