/* 古典星空外觀：首頁抽屜選單、多層遠景星點、星座代表色。只負責畫面，不碰遊戲資料。 */
(()=>{
  const root=document.documentElement;

  // 三層遠景星點：先產生成圖片，星圖和首頁共用
  let seed=7;
  const rnd=(a,b)=>{seed=(seed*16807)%2147483647;return a+(seed/2147483647)*(b-a);};
  function layer(count,min,max,alpha){
    let dots='';
    for(let i=0;i<count;i++){
      dots+='<circle cx="'+rnd(0,400).toFixed(1)+'" cy="'+rnd(0,400).toFixed(1)+'" r="'+rnd(min,max).toFixed(2)+'" fill="'+(i%7===0?'#f3dfab':i%5===0?'#bcd0ff':'#f2efe6')+'" opacity="'+rnd(alpha*.4,alpha).toFixed(2)+'"/>';
    }
    return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">'+dots+'</svg>')+'")';
  }
  root.style.setProperty('--stars-far',layer(190,.35,.7,.6));
  root.style.setProperty('--stars-mid',layer(55,.6,1.15,.85));
  root.style.setProperty('--stars-near',layer(14,1.1,1.8,1));

  // 首頁右上角的抽屜選單
  const toggle=document.createElement('button');
  toggle.type='button';toggle.id='drawerToggle';toggle.className='utility';
  toggle.setAttribute('aria-haspopup','dialog');
  toggle.innerHTML='<i aria-hidden="true"></i><span>選單</span>';
  document.querySelector('.navbar').append(toggle);

  const link=(page,text)=>'<button type="button" data-nav="'+page+'">'+text+'</button>';
  // data-proxy：代按頁面上原本的按鈕，功能完全沿用
  const proxy=id=>'<button type="button" data-proxy="'+id+'"></button>';
  const drawer=document.createElement('dialog');
  drawer.id='drawer';
  drawer.setAttribute('aria-label','選單');
  drawer.innerHTML='<div class="drawer-top"><h2>選單</h2><button type="button" data-close aria-label="關閉選單">✕</button></div>'+
    '<div class="drawer-group">'+link('report','冒險戰績')+link('teacher','老師後台')+link('guide','貓頭鷹秘笈')+'</div>'+
    '<h3>設定</h3><div class="drawer-group small">'+proxy('fontSetting')+proxy('audioSetting')+proxy('musicSetting')+proxy('voiceSetting')+proxy('motionSetting')+proxy('cloudSetting')+proxy('requestReset')+'</div>'+
    '<h3>探索</h3><div class="drawer-group small">'+link('sanctuary','十二宮地圖')+link('sky','星空')+link('compass','星象羅盤')+link('journal','冒險日記')+'<button type="button" data-birthday="open">我的生日星座</button></div>';
  document.body.append(drawer);

  function labels(){
    drawer.querySelectorAll('[data-proxy]').forEach(b=>{
      const original=document.getElementById(b.dataset.proxy);
      b.hidden=!original;
      if(original)b.textContent=original.textContent.replace(/^[^一-鿿]+/,'');
    });
  }
  toggle.addEventListener('click',()=>{labels();drawer.showModal();});
  drawer.addEventListener('click',e=>{
    if(e.target===drawer||e.target.closest('[data-close]')){drawer.close();return;}
    const button=e.target.closest('button');
    if(!button)return;
    const id=button.dataset.proxy;
    if(!id){drawer.close();return;}
    // 字級、聲音、動態效果按了留在選單裡看結果，其他會開視窗的先收起選單
    e.stopPropagation();
    const stay=id==='fontSetting'||id==='audioSetting'||id==='motionSetting';
    if(!stay)drawer.close();
    document.getElementById(id).click();
    if(stay)labels();
  });

  function decorate(){
    document.body.dataset.page=page;
    // 每個星座只在標題下的小線條露出代表色
    const unit=page==='island'?islands[current]:null;
    if(unit)root.style.setProperty('--sign',unit.color);
    else root.style.removeProperty('--sign');
  }
  document.addEventListener('zodiac:rendered',decorate);
  decorate();
})();
