/* 每一宮有自己的天色和光線：只換背景，不動內容 */
(()=>{
  // [天頂, 地平線, 光的顏色, 光的位置 x, y]
  const tones=[
    ['#2a0e1c','#8a2f1a','#ff8a3d',78,88],  // 牡羊：火紅黃昏
    ['#0d2117','#35552c','#f0cf72',22,82],  // 金牛：綠草原的月暈
    ['#0c1d3a','#235a7a','#9fe6ff',32,24],  // 雙子：青藍雙光
    ['#09192d','#21486a','#d6e9ff',52,16],  // 巨蟹：海潮和月亮
    ['#2c1906','#87500f','#ffc247',50,92],  // 獅子：金色日冕
    ['#2a2110','#75622a','#ffe9a6',74,26],  // 處女：麥田暖光
    ['#221834','#7a4266','#ffc6d9',50,88],  // 天秤：玫瑰霞光
    ['#1b0a1e','#561430','#ff5566',70,84],  // 天蠍：暗紅紫
    ['#11082e','#34307a','#bba9ff',30,72],  // 射手：銀河紫
    ['#091626','#2c5068','#c3eaff',80,20],  // 摩羯：冰藍山色
    ['#07202e','#10596c','#62f2e2',24,76],  // 水瓶：青藍水光
    ['#0e1140','#40327f','#9fbcff',60,82]   // 雙魚：藍紫水光
  ];
  const sky=document.createElement('div');
  sky.id='atmos';
  sky.setAttribute('aria-hidden','true');
  document.body.prepend(sky);
  function paint(){
    const on=page==='island'?tones[current]:(window.seasonAtmos?window.seasonAtmos():null);
    document.body.classList.toggle('has-atmos',!!on);
    if(!on)return;
    const [top,low,glow,x,y]=on;
    sky.style.cssText='--a-top:'+top+';--a-low:'+low+';--a-glow:'+glow+';--a-x:'+x+'%;--a-y:'+y+'%';
  }
  document.addEventListener('zodiac:rendered',paint);
  paint();
})();
