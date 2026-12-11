/* Music, courtyard wind and transition sounds are synthesized locally. */
const voyageAudio=(()=>{
  let context,bus,music,wind,gusts,interval,enabled=false,ducked=false,scene='home',beat=0,score,nextTime=0;
  let cueTimers=[],reward;
  const hz=n=>440*2**((n-69)/12);
  function ramp(node,volume,speed=.18){node.gain.setTargetAtTime(volume,context.currentTime,speed);}
  function soundAt(pitch,at,length,volume,target,type='triangle',attack=.025,detune=0){
    const oscillator=context.createOscillator(),envelope=context.createGain();
    oscillator.type=type;oscillator.frequency.value=hz(pitch);oscillator.detune.value=detune;
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(volume,at+attack);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(envelope).connect(target);oscillator.start(at);oscillator.stop(at+length+.03);
  }
  function initialize(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    context=new Audio();
    bus=context.createGain();music=context.createGain();wind=context.createGain();
    bus.gain.value=0;wind.gain.value=0;
    music.connect(bus);wind.connect(bus);bus.connect(context.destination);
    const samples=context.sampleRate*3;
    const buffer=context.createBuffer(1,samples,context.sampleRate);
    const signal=buffer.getChannelData(0);
    let tail=0;
    for(let i=0;i<samples;i++){
      tail=(tail+(Math.random()*2-1)*.035)/1.035;
      signal[i]=tail*(.66-.32*Math.cos(i/samples*Math.PI*2));
    }
    gusts=context.createBufferSource();
    gusts.buffer=buffer;gusts.loop=true;
    const low=context.createBiquadFilter();low.type='lowpass';low.frequency.value=780;
    gusts.connect(low).connect(wind);gusts.start();
    return true;
  }
  // 每 0.1 秒把接下來的音符排好，節奏才穩
  function tick(){
    if(!score)score=createScore(context,music);
    if(nextTime<context.currentTime)nextTime=context.currentTime+.06;
    // 試聽時播完整版
    const quiet=scene==='island'||scene==='gate'||scene==='journal'||scene==='notes'||scene==='guide';
    const calm=quiet&&!document.querySelector('#musicDialog')?.open;
    while(nextTime<context.currentTime+.35){
      score.play(beat++,nextTime,calm);
      nextTime+=score.STEP;
    }
  }
  function levels(){
    if(!context)return;
    ramp(bus,enabled&&!document.hidden?1:0,.06);
    ramp(music,ducked?.18:1);
    ramp(wind,scene==='transit'?.34:scene==='sanctuary'||scene==='gate'?.19:0);
  }
  async function wake(){
    if(!enabled||document.hidden)return;
    try{
      if(!context&&!initialize())return;
      await context.resume();
      if(!enabled||document.hidden){levels();return;}
      levels();
      if(!interval){tick();interval=setInterval(tick,100);}
    }catch{
      notice('這個瀏覽器目前無法播放背景聲音。');
    }
  }
  function cancelCues(){
    cueTimers.forEach(clearTimeout);
    cueTimers=[];
  }
  // 過關音效用獨立的音量節點，離開畫面或重播時可以整段切掉
  function stopReward(){
    reward?.disconnect();
    reward=null;
  }
  // starTimes：每顆星亮起的秒數（和動畫相同）；end：整個星座完成的秒數
  async function playReward(starTimes,end,fanfare){
    stopReward();
    if(!enabled||document.hidden)return;
    const asked=performance.now();
    await wake();
    if(context?.state!=='running')return;
    stopReward();
    reward=context.createGain();
    reward.connect(bus);
    const zero=context.currentTime+.03-(performance.now()-asked)/1000;
    const note=(pitch,after,length,volume,type,attack=.012)=>
      soundAt(pitch,Math.max(context.currentTime,zero+after),length,volume,reward,type,attack);
    // 過關小號角
    if(fanfare)[[67,0],[72,.13],[76,.26],[79,.39]].forEach(([pitch,after],i)=>{
      note(pitch,after,i===3?.7:.24,.085,'triangle');
      note(pitch+12,after,.2,.022,'sine');
    });
    // 星星依亮起順序越叮越高（五聲音階）
    const scale=[72,74,76,79,81,84,86,88,91,93,96,98];
    [...starTimes].sort((a,b)=>a-b).forEach((after,i)=>{
      const pitch=scale[Math.min(i,scale.length-1)];
      note(pitch,after+.12,.75,.075,'sine',.006);
      note(pitch+12,after+.12,.28,.018,'sine',.004);
    });
    // 星座完成：和弦與一串閃爍音
    [60,67,72,76,79].forEach(pitch=>note(pitch,end+.15,1.9,.045,'triangle',.05));
    [96,100,103,108,103,108].forEach((pitch,i)=>note(pitch,end+.25+i*.09,.4,.02,'sine',.005));
  }
  // 作答音效。kind：right 答對一步、solved 解開整題、wrong 答錯
  async function playAnswer(kind,step=0){
    if(!enabled||document.hidden)return;
    await wake();
    if(context?.state!=='running')return;
    const now=context.currentTime+.02;
    const note=(pitch,after,length,volume,type,attack=.008)=>soundAt(pitch,now+after,length,volume,bus,type,attack);
    if(kind==='wrong'){
      // 低而柔和，提醒再試一次，不要像警報
      note(55,0,.22,.11,'triangle',.02);
      note(51,.17,.38,.1,'triangle',.02);
    }else if(kind==='solved'){
      [76,79,84,88].forEach((pitch,i)=>{
        note(pitch,i*.09,i===3?.75:.3,.085,'sine');
        note(pitch+12,i*.09,.2,.018,'sine');
      });
    }else{
      // 連續答對時音調跟著往上
      const pitch=79+[0,2,4,5,7,9,11,12][Math.min(step,7)];
      note(pitch,0,.2,.085,'sine');
      note(pitch+5,.09,.35,.085,'sine');
    }
  }
  function stoneStep(at){
    const noise=context.createBufferSource(),shape=context.createBiquadFilter(),gain=context.createGain();
    noise.buffer=gusts.buffer;
    shape.type='bandpass';shape.frequency.value=680;shape.Q.value=.8;
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(.115,at+.017);
    gain.gain.exponentialRampToValueAtTime(.0001,at+.10);
    noise.connect(shape).connect(gain).connect(bus);
    noise.start(at,.52);noise.stop(at+.11);
    soundAt(43,at,.12,.025,bus,'sine',.012);
  }
  function playCue(after,play){
    const timer=setTimeout(()=>{
      if(enabled&&!document.hidden&&scene==='transit'&&context?.state==='running')play(context.currentTime+.012);
    },after);
    cueTimers.push(timer);
  }
  function stop(){
    clearInterval(interval);interval=null;cancelCues();levels();
    if(context?.state==='running')context.suspend().catch(()=>{});
  }
  return {
    setEnabled(value,activate=false){enabled=value;if(activate&&enabled)wake();else if(!enabled)stop();},
    wake,
    visibility(){if(document.hidden)stop();else if(context)wake();},
    setScene(value){scene=value;if(value!=='transit')cancelCues();if(value!=='island')stopReward();levels();},
    reward:playReward,
    changeMusic(){score?.stop();score=null;beat=0;nextTime=0;wake();},
    answer:playAnswer,
    duck(value){ducked=value;levels();},
    ascend(reduced){
      cancelCues();
      if(!enabled||!context||context.state!=='running')return;
      playCue(reduced?25:270,at=>{
        soundAt(72,at,.92,.055,bus,'sine',.012);
        soundAt(84,at+.025,.46,.019,bus,'sine',.011);
        soundAt(79,at+.125,.74,.032,bus,'sine',.014);
      });
      if(!reduced)[835,1020,1210,1390].forEach(after=>playCue(after,stoneStep));
    }
  };
})();
const fonts=['標準','大字','特大字'];
const reportThreshold=.75;
const percent=(right,total)=>total?Math.round(100*right/total)+'%':'—';
const totalStars=()=>state.ratings.flat().reduce((sum,n)=>sum+n,0);
const pageBack=()=>'<div class="actions page-back">'+button('returnVoyage','返回挑戰','quiet')+'</div>';
function updateControls(){
  document.documentElement.style.setProperty('--voyage-font',([100,112.5,125][state.font]??100)+'%');
  const font=document.querySelector('#fontSetting');
  font.textContent='字級：'+fonts[state.font];
  font.setAttribute('aria-label','調整字級，目前'+fonts[state.font]);
  const sound=document.querySelector('#audioSetting');
  sound.textContent=state.audio?'♪ 聲音開啟':'♪ 靜音中';
  sound.setAttribute('aria-pressed',String(state.audio));
  sound.setAttribute('aria-label',state.audio?'靜音音樂和音效':'開啟音樂和音效');
}
let messageTimeout;
function notice(copy){
  const el=document.querySelector('#systemNotice');
  clearTimeout(messageTimeout);el.textContent=copy;el.hidden=false;
  messageTimeout=setTimeout(()=>{el.hidden=true;},3800);
}
function compassView(){
  return '<section class="wrap scene">'+heading('旅人收藏','星象羅盤','沿著十二宮的石階，檢視一路收集的星光。')+pageBack()+
    '<div class="system-summary"><article class="panel"><b>星光</b><strong>'+state.completed+' / 12</strong></article><article class="panel"><b>星座徽章</b><strong>'+state.completed+' / 12</strong></article><article class="panel"><b>神話信物</b><strong>'+state.completed+' / 12</strong></article></div>'+
    '<figure class="compass-wheel" aria-label="已收回 '+state.completed+' 道星光的羅盤">'+roundSky(state.completed,false)+'<figcaption class="actions">'+read('星象羅盤。已取得 '+state.completed+' 道星光、'+state.completed+' 枚徽章和 '+state.completed+' 件神話信物。')+'</figcaption></figure>'+
    '<div class="journal">'+islands.map(u=>{
      const done=u.i<state.completed;
      return '<article class="panel '+(done?'':'locked')+'">'+(done?'':sealed(u.i))+'<span class="windl" aria-hidden="true">'+symbol(u)+'</span><h3>'+u.palace+'</h3><p class="sub">'+u.name+'</p><p>'+(done?'<span class="eyegold">✦ 星光、徽章已入冊</span><br>'+u.token:'尚未收集')+'</p>'+(done?'<button class="btn" type="button" data-review="'+u.i+'">翻開日記</button>':'')+'</article>';
    }).join('')+'</div></section>';
}
function canReadIsland(i){
  return state.ready&&Number.isInteger(i)&&i>=0&&i<12&&i<state.visited;
}
function islandNotes(u){
  return '<section class="wrap scene">'+heading('冒險日記',u.palace+' · '+u.name)+
    '<div class="actions page-back">'+navButton('journal','返回冒險日記','quiet')+button('returnVoyage','返回挑戰','quiet')+'</div>'+
    '<div class="island-grid"><section class="panel"><p class="eyebrow">故事時間 · 希臘神話</p><h2>'+u.speaker+'</h2>'+art(u)+'<ol class="story-lines">'+u.dialogue.map(line=>'<li>'+line+'</li>').join('')+'</ol><p class="sub">'+u.takeaway+'</p><div class="actions">'+readAll(u)+'</div></section>'+
    '<section class="panel"><p class="eyebrow">星空小秘密</p><h2>'+u.name+'的星空筆記</h2>'+starBoard(u)+starFacts(u)+'<p class="sub">'+u.clue+' 星圖依實際星星位置繪製，北方在上、東方在左；星星越大代表看起來越亮。</p><div class="actions">'+read(u.name+'。'+u.clue+' '+u.position+' 代表亮星是'+u.star+'。最佳觀測時節是'+u.windson+'。')+'</div></section></div></section>';
}
function reportView(){
  const total=state.stats.reduce((sum,s)=>sum+s.total,0);
  const right=state.stats.reduce((sum,s)=>sum+s.right,0);
  const recap=islands.filter(u=>{
    const s=state.stats[u.i];
    return s.total&&s.right/s.total<reportThreshold;
  });
  const average=total?percent(right,total):'尚無紀錄';
  const summary=total?'已完成 '+total+' 次關卡練習。一次就過關 '+average+'。':'快去闖關，戰績就會出現在這裡！';
  return '<section class="wrap scene">'+heading('我的紀錄','冒險戰績','看看你闖了幾關、拿了幾顆星！')+pageBack()+
    '<div class="system-summary"><article class="panel"><b>一次就過關</b><strong>'+average+'</strong></article><article class="panel"><b>闖過的關卡</b><strong>'+total+' 關次</strong></article><article class="panel"><b>收集到的星星</b><strong>'+totalStars()+' / 108 ★</strong></article></div>'+
    '<section class="panel report-review"><h2>再挑戰看看</h2><p class="sub">'+(recap.length?'這幾個星座很愛躲，點一下再去會會它們。':total?'目前沒有低於 75% 的星座。':'等完成幾關後，就能在這裡看到適合回顧的星座。')+'</p>'+
    (recap.length?'<div class="actions">'+recap.map(u=>'<button class="btn gold" type="button" data-review="'+u.i+'">'+u.name+'</button>').join('')+'</div>':'')+'<div class="actions">'+read(summary)+'</div></section>'+
    '<section class="panel report-wrap"><h2>各星座的答題紀錄</h2><div class="report-scroll" tabindex="0" aria-label="各星座答題紀錄表"><table class="report-table"><thead><tr><th scope="col">星座</th><th scope="col">首次正確 / 完成關次</th><th scope="col">正確率</th><th scope="col">狀態</th></tr></thead><tbody>'+islands.map(u=>{
      const s=state.stats[u.i],review=s.total&&s.right/s.total<reportThreshold;
      return '<tr><th scope="row">'+(canReadIsland(u.i)?'<button type="button" data-review="'+u.i+'">'+u.name+'</button>':u.name)+'</th><td>'+s.right+' / '+s.total+'</td><td>'+percent(s.right,s.total)+'</td><td class="'+(review?'review-mark':'')+'">'+(s.total?review?'再挑戰看看':'表現穩定':'尚無紀錄')+'</td></tr>';
    }).join('')+'</tbody></table></div></section></section>';
}
let resetStep=0,resetTrigger;
function resetDialog(){
  const d=document.querySelector('#resetDialog'),last=resetStep===2;
  d.innerHTML='<div class="dialog-content"><h2 id="resetTitle">'+(last?'最後確認重新挑戰':'要重新挑戰嗎？')+'</h2><p id="resetDescription">'+
    (last?'確認後，這個瀏覽器中的旅人名字、造型、徽章、謎題評價、答題紀錄和證書進度都會清除。':'新的旅程會從序章開始。你可以先取消，繼續目前的進度。')+
    '</p><div class="actions">'+button('cancelReset','保留目前進度','gold')+button(last?'confirmReset':'nextReset',last?'清除進度並重新挑戰':'繼續確認','quiet')+'</div></div>';
  if(!d.open)d.showModal();
  d.querySelector('#cancelReset').focus();
}
function beginReset(trigger){
  resetTrigger=trigger;resetStep=1;resetDialog();
}
function closeReset(){
  const d=document.querySelector('#resetDialog');
  if(d.open)d.close();
  resetStep=0;resetTrigger?.focus();resetTrigger=null;
}
function restartVoyage(){
  const d=document.querySelector('#resetDialog');
  if(resetStep!==2||!d.open)return;
  const {font,audio}=state;
  closeReset();state={...freshSave(),font,audio};
  save();clearTimeout(climbTimer);
  introStep=0;current=0;chapter=null;replay=false;transit=null;suspendedPage=null;
  updateControls();show('intro');
  announce('已清除舊進度。請建立新的旅人。');
}
