/* 我的生日星座：用生日找到守護星座，得到稱號、專屬劇情和小任務。
   生日不會儲存或上傳，這台裝置只記住是第幾個星座。 */
(()=>{
const KEY='heroes-of-the-zodiac-guardian';
// 每個星座開始的 [月, 日]，順序同十二宮
const STARTS=[[3,21],[4,20],[5,21],[6,22],[7,23],[8,23],[9,23],[10,24],[11,23],[12,22],[1,20],[2,19]];
// [稱號, 守護者對你說的話, 生活小任務]。想改文字改這裡
const GUARDIANS=[
  ['金羊毛的開路者','我曾載著兩個孩子飛過大海。起飛前我也會怕，可是有人需要我，我就先跨出第一步。你也有這樣的勇氣。','今天主動幫一位同學，或是遇到不會的事先開口問。'],
  ['白牛的沉穩守護者','我走得不快，但每一步都踩得很穩。別人催你的時候，記得你可以先看清楚，再往前走。','做一件需要耐心的事，從頭到尾慢慢完成。'],
  ['雙星的知心夥伴','我們兄弟一起航海、一起冒險，最亮的時刻都是兩個人一起的時候。你很懂得怎麼和人作伴。','和一位朋友分享你今天學到的一件事。'],
  ['小小勇氣的守衛','我的個子很小，可是朋友有難時，我還是舉起了鉗子。保護重要的人，不需要長得很大。','看到有人落單，過去和他打聲招呼。'],
  ['猛獅之心的挑戰者','山谷裡的吼聲很大，但真正的力量是冷靜。先看清楚問題，再大膽行動，你就是自己的英雄。','挑一件一直不敢做的小事，想好方法後試一次。'],
  ['麥穗的細心園丁','麥子不會一夜長大。你願意注意小地方、一天一天照顧，所以能收穫別人看不見的成果。','把書桌或書包整理好，或照顧一株植物。'],
  ['天秤的公道之聲','天平要兩邊都放上東西才量得準。你願意聽不同的人說話，大家因此相信你。','遇到意見不同時，先把對方的理由說一遍。'],
  ['蠍尾的洞察者','我躲在沙裡，看見很多別人沒注意的事。你觀察力很強，記得也看看別人的長處。','找出一位同學的優點，親口告訴他。'],
  ['逐星的神射手','我射偏過很多次，每次都看看箭落在哪裡，再調整一點點。目標再遠，你也能一步步靠近。','訂一個小目標，練習三次，看看進步多少。'],
  ['山海之間的探路者','那天我跳進河裡，長出了魚尾巴。遇到沒想過的狀況，你總能找出新辦法。','用一個和平常不一樣的方法完成一件事。'],
  ['星河的送水人','一杯水看起來很普通，在口渴的人手上就是寶物。你常常發現別人需要什麼。','主動做一件讓全班都舒服一點的小事。'],
  ['雙魚的溫柔嚮導','河水很急的時候，我們用帶子牽著彼此。你能感受到別人的心情，是很珍貴的能力。','問一位家人今天過得好不好，認真聽完。']
];

const read=()=>{
  try{const i=localStorage.getItem(KEY);return i!==null&&GUARDIANS[i]?Number(i):null;}catch{return null;}
};
let mine=read();
// 回傳生日屬於第幾個星座
function signFor(month,day){
  const key=month*100+day;
  const order=STARTS.map(([m,d],i)=>[m*100+d,i]).sort((a,b)=>a[0]-b[0]);
  const found=order.filter(([start])=>start<=key).pop();
  return found?found[1]:9; // 1 月 1～19 日是摩羯座
}
function range(i){
  const [m,d]=STARTS[i],[nm,nd]=STARTS[(i+1)%12];
  const end=new Date(2024,nm-1,nd-1);
  return m+'/'+d+'～'+(end.getMonth()+1)+'/'+end.getDate();
}

const dialog=document.createElement('dialog');
dialog.id='birthDialog';
dialog.setAttribute('aria-labelledby','birthTitle');
document.body.append(dialog);
dialog.addEventListener('close',()=>stopReading());

function shape(u){
  const xs=u.points.map(p=>p[0]),ys=u.points.map(p=>p[1]);
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  const k=Math.min(200/Math.max(w,1),100/Math.max(h,1));
  const pts=u.points.map(([x,y])=>[120+(x-Math.min(...xs)-w/2)*k,65+(y-Math.min(...ys)-h/2)*k]);
  return '<svg class="birth-stars" viewBox="0 0 240 130" aria-hidden="true">'+
    u.edges.map(([a,b])=>'<line pathLength="1" x1="'+pts[a][0]+'" y1="'+pts[a][1]+'" x2="'+pts[b][0]+'" y2="'+pts[b][1]+'"/>').join('')+
    pts.map(([x,y],i)=>'<circle style="animation-delay:'+(i*.12)+'s" cx="'+x+'" cy="'+y+'" r="4"/>').join('')+'</svg>';
}

function ask(){
  dialog.innerHTML='<form><h2 id="birthTitle">你的生日是哪一天？</h2><p>找出守護你的星座。生日不會被儲存或上傳。</p>'+
    '<div class="birth-row"><label>月 <select name="month">'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' 月</option>').join('')+'</select></label>'+
    '<label>日 <select name="day"></select></label></div>'+
    '<div class="actions"><button type="submit" class="btn gold">找出我的星座</button><button type="button" class="btn quiet" data-birthday="close">先不要</button></div></form>';
  const month=dialog.querySelector('[name=month]'),day=dialog.querySelector('[name=day]');
  const days=()=>{
    const keep=Number(day.value)||1,max=new Date(2024,Number(month.value),0).getDate();
    day.replaceChildren(...Array.from({length:max},(_,i)=>new Option((i+1)+' 日',i+1)));
    day.value=Math.min(keep,max);
  };
  month.onchange=days;days();
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    mine=signFor(Number(month.value),Number(day.value));
    try{localStorage.setItem(KEY,String(mine));}catch{}
    result();
    render();
  };
}

function result(){
  const u=islands[mine],[title,words,mission]=GUARDIANS[mine];
  const cleared=state.completed>mine,reachable=state.ready&&state.completed>=mine;
  const status=cleared?'✦ 稱號已覺醒':reachable?'通過'+u.palace+'，稱號就會覺醒':'再往上爬就能到達'+u.palace+'，通過後稱號覺醒';
  dialog.innerHTML='<div class="birth-card'+(cleared?' awake':'')+'" style="--tone:'+u.color+'"><p class="eyebrow">你的守護星座 · '+range(mine)+'</p>'+
    '<h2 id="birthTitle">'+u.symbol+'︎ '+u.name+'</h2>'+shape(u)+
    '<p class="birth-title">「'+title+'」</p><p class="birth-status">'+status+'</p>'+
    '<blockquote>'+words+'<cite>── '+u.figure+'</cite></blockquote>'+
    '<p class="birth-mission"><b>守護任務</b>'+mission+'</p>'+
    '<p class="birth-fact">小知識：生日星座是兩千多年前訂的分法。現在你生日那天，太陽在天上的位置常常已經是前一個星座了。</p>'+
    '<div class="actions">'+(reachable?'<button type="button" class="btn gold" data-birthday="go">前往'+u.palace+'</button>':'')+
    '<button type="button" class="btn" data-birthday="read">◖ 朗讀</button><button type="button" class="btn quiet" data-birthday="again">重新輸入</button><button type="button" class="btn quiet" data-birthday="close">關閉</button></div></div>';
}

function open(){
  if(mine===null)ask();else result();
  dialog.showModal();
}
const shut=()=>{stopReading();dialog.close();};

document.addEventListener('click',e=>{
  const action=e.target.closest('[data-birthday]')?.dataset.birthday;
  if(!action)return;
  if(action==='open')open();
  else if(action==='close')shut();
  else if(action==='again')ask();
  else if(action==='read'){
    const [title,words,mission]=GUARDIANS[mine];
    say('你的守護星座是'+islands[mine].name+'。稱號是'+title+'。'+words+'守護任務：'+mission);
  }
  else if(action==='go'){shut();visit(mine);}
});

// 每次換頁後，把按鈕、卡片和地圖標記放上去
function decorate(){
  const main=document.querySelector('#main');
  const home=main.querySelector('.hero-body .actions');
  if(home&&!home.querySelector('[data-birthday]'))
    home.insertAdjacentHTML('beforeend','<button type="button" class="btn quiet" data-birthday="open">★ '+(mine===null?'我的生日星座':'我是'+islands[mine].name)+'</button>');
  main.querySelectorAll('.birth-banner').forEach(n=>n.remove());
  main.querySelectorAll('.palace-gate').forEach(g=>g.classList.toggle('my-sign',Number(g.dataset.island)===mine));
  const back=main.querySelector('.page-back');
  if(back&&(page==='compass'||page==='report')){
    const text=mine===null?'<b>我的生日星座</b><span>找出守護你的星座，拿到專屬稱號。</span>':
      '<b>'+islands[mine].symbol+'︎ 我的守護星座：'+islands[mine].name+'</b><span>'+(state.completed>mine?'稱號「'+GUARDIANS[mine][0]+'」':'通過'+islands[mine].palace+'即可覺醒稱號')+'</span>';
    back.insertAdjacentHTML('afterend','<button type="button" class="birth-banner" data-birthday="open">'+text+'<em>查看 ›</em></button>');
  }
  const content=main.querySelector('#islandContent');
  if(content&&page==='island'&&current===mine)
    content.insertAdjacentHTML('beforebegin','<button type="button" class="birth-banner" data-birthday="open"><b>★ 這是你的守護宮</b><span>'+(state.completed>mine?'稱號「'+GUARDIANS[mine][0]+'」已覺醒':'通過這一宮，覺醒專屬稱號')+'</span><em>查看 ›</em></button>');
}
function render(){
  document.querySelectorAll('#main .hero-body [data-birthday]').forEach(n=>n.remove());
  decorate();
}
document.addEventListener('zodiac:rendered',decorate);
})();
