/* 配樂（全部原創，由瀏覽器即時合成）與「選配樂」視窗。
   calm：在宮殿裡聽故事、解謎時，每首都只留輕柔的部分，不干擾思考。 */
const MUSIC_STYLES=[
  {id:'lyre',name:'神殿豎琴',note:'古希臘風的豎琴和笛子'},
  {id:'epic',name:'史詩熱血',note:'戰鼓和號角，像要出征'},
  {id:'march',name:'勇者進行曲',note:'明亮開朗，邊走邊哼'},
  {id:'pixel',name:'像素冒險',note:'電動遊戲的跳躍感'},
  {id:'gentle',name:'星夜輕音',note:'原本的柔和版，最安靜'}
];
const MUSIC_KEY='heroes-of-the-zodiac-music';
let musicChoice='lyre'; // 預設：神殿豎琴
try{
  const saved=localStorage.getItem(MUSIC_KEY);
  if(MUSIC_STYLES.some(s=>s.id===saved))musicChoice=saved;
}catch{}

function createScore(context,output){
  const hz=n=>440*2**((n-69)/12);
  // 壓縮器讓很多聲音一起響時不會破音
  const press=context.createDynamicsCompressor();
  press.threshold.value=-18;press.ratio.value=5;press.attack.value=.004;press.release.value=.22;
  const master=context.createGain();
  master.gain.value=.9;
  press.connect(master).connect(output);

  const noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;

  function envelope(at,attack,length,volume){
    const g=context.createGain();
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+attack);
    g.gain.setTargetAtTime(volume*.6,at+attack,length*.35);
    g.gain.setTargetAtTime(.0001,at+length*.85,length*.09);
    g.connect(press);
    return g;
  }
  // 幾個微微走音的波形疊起來，聽起來像一整個聲部
  function section(pitch,at,length,volume,{attack=.02,bright=2400,open=0,spread=[-7,7],type='sawtooth'}={}){
    const filter=context.createBiquadFilter();
    filter.type='lowpass';filter.Q.value=.8;
    filter.frequency.setValueAtTime(open||bright,at);
    if(open)filter.frequency.exponentialRampToValueAtTime(bright,at+attack*2.5);
    filter.connect(envelope(at,attack,length,volume));
    for(const detune of spread){
      const o=context.createOscillator();
      o.type=type;o.frequency.value=hz(pitch);o.detune.value=detune;
      o.connect(filter);o.start(at);o.stop(at+length+.2);
    }
  }
  // 撥弦、鐘琴：一下就響，慢慢消失
  function pluck(pitch,at,length,volume,type='triangle'){
    const o=context.createOscillator(),g=context.createGain();
    o.type=type;o.frequency.value=hz(pitch);
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+.008);
    g.gain.exponentialRampToValueAtTime(.0001,at+length);
    o.connect(g).connect(press);o.start(at);o.stop(at+length+.05);
  }
  // 笛子：圓潤的音加一點抖音
  function flute(pitch,at,length,volume){
    const o=context.createOscillator(),shake=context.createOscillator(),depth=context.createGain();
    o.frequency.value=hz(pitch);
    shake.frequency.value=5.2;depth.gain.value=hz(pitch)*.008;
    shake.connect(depth).connect(o.frequency);
    o.connect(envelope(at,.09,length,volume));
    o.start(at);shake.start(at);o.stop(at+length+.2);shake.stop(at+length+.2);
  }
  function burst(at,length,volume,type,frequency,attack=.003){
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain();
    source.buffer=noise;
    filter.type=type;filter.frequency.value=frequency;
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+attack);
    g.gain.exponentialRampToValueAtTime(.0001,at+length);
    source.connect(filter).connect(g).connect(press);
    source.start(at,Math.random());source.stop(at+length+.05);
  }
  // 鼓：音高快速往下掉，加一下鼓皮的聲音
  function drum(at,volume,from=130,to=43,length=.46){
    const o=context.createOscillator(),g=context.createGain();
    o.frequency.setValueAtTime(from,at);
    o.frequency.exponentialRampToValueAtTime(to,at+length*.35);
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+.006);
    g.gain.exponentialRampToValueAtTime(.0001,at+length);
    o.connect(g).connect(press);o.start(at);o.stop(at+length+.05);
    burst(at,.09,volume*.35,'lowpass',900);
  }
  const snare=(at,volume)=>burst(at,.11,volume,'bandpass',1900);
  const crash=(at,volume)=>burst(at,1.7,volume,'highpass',4200,.008);
  const brass=(pitch,at,length,volume)=>section(pitch,at,length,volume,{attack:.045,open:500,bright:2900,spread:[-9,0,9]});
  // 找出這一格開始的旋律音
  const melody=(bar,beat,play)=>{for(const [when,pitch,long] of bar)if(when===beat)play(pitch,long);};

  /* ── 史詩熱血：D 小調，主題 8 小節 → 高潮 8 小節 → 蓄力 8 小節 ── */
  function epic(){
    const STEP=60/132/4;
    const CHORDS=[[38,62,65,69],[34,58,62,65],[41,60,65,69],[36,60,64,67],[38,62,65,69],[34,58,62,65],[43,58,62,67],[33,57,61,64]];
    const THEME=[
      [[0,74,6],[6,69,2],[8,74,4],[12,77,4]],[[0,77,6],[6,74,2],[8,70,8]],
      [[0,72,4],[4,77,4],[8,81,6],[14,79,2]],[[0,79,8],[8,76,4],[12,72,4]],
      [[0,74,6],[6,77,2],[8,81,4],[12,86,4]],[[0,82,6],[6,81,2],[8,77,8]],
      [[0,79,4],[4,82,4],[8,79,4],[12,74,4]],[[0,76,4],[4,81,4],[8,85,8]]
    ];
    const strings=(pitch,at,volume)=>section(pitch,at,STEP*1.7,volume,{attack:.008,bright:2100});
    return {STEP,play(step,at,calm){
      const bar=Math.floor(step/16)%24,beat=step%16,part=Math.floor(bar/8),i=bar%8;
      const [root,...chord]=CHORDS[i];
      if(beat===0){
        chord.forEach(p=>section(p,at,STEP*16,calm?.012:.016,{attack:.35,bright:1300,spread:[-11,11]}));
        if(i===0&&!calm)crash(at,.11);
      }
      if(beat%2===0){
        const accent=beat===0||beat===6||beat===12;
        strings(chord[[0,1,2,1,0,2,1,2][beat/2]],at,calm?(accent?.026:.017):(accent?.05:.03));
      }else if(!calm&&part===1)strings(chord[0]+12,at,.016);
      if((calm?[0,8]:[0,3,6,8,11,14]).includes(beat))section(root,at,STEP*(calm?6:2.6),calm?.04:.085,{attack:.012,bright:520,spread:[-4,4]});
      if(calm){if(beat===0)drum(at,.12);return;}
      if((part===1?[0,3,6,8,10,11,14]:[0,6,8,11]).includes(beat))drum(at,beat===0||beat===8?.5:.3);
      if(beat===4||beat===12)snare(at,.12);
      if(i===7&&beat>=8){snare(at,.04+(beat-8)*.017);snare(at+STEP/2,.03+(beat-8)*.012);if(beat>=12)drum(at,.26);}
      if(part<2)melody(THEME[i],beat,(pitch,long)=>{
        brass(pitch-12,at,STEP*long,.055);
        brass(pitch,at,STEP*long,part===1?.045:.026);
        if(part===1)brass(pitch-5,at,STEP*long,.02);
      });
      else if(beat===0||beat===10){
        brass(chord[0]-12,at,STEP*(beat?5:8),.05);
        brass(chord[2]-12,at,STEP*(beat?5:8),.036);
      }
    }};
  }

  /* ── 勇者進行曲：C 大調，小號加鐘琴，低音一拍一拍往前走 ── */
  function march(){
    const STEP=60/112/4;
    const CHORDS=[[36,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69],[36,60,64,67],[41,60,65,69],[43,59,62,65],[36,60,64,67]];
    const THEME=[
      [[0,72,3],[3,72,1],[4,76,4],[8,79,4],[12,76,4]],[[0,74,6],[6,71,2],[8,67,8]],
      [[0,69,3],[3,71,1],[4,72,4],[8,76,4],[12,72,4]],[[0,77,6],[6,76,2],[8,74,4],[12,72,4]],
      [[0,76,3],[3,76,1],[4,79,4],[8,84,8]],[[0,81,4],[4,79,2],[6,77,2],[8,81,8]],
      [[0,79,4],[4,77,4],[8,74,4],[12,71,4]],[[0,72,10],[12,67,4]]
    ];
    return {STEP,play(step,at,calm){
      const bar=Math.floor(step/16)%16,beat=step%16,i=bar%8,second=bar>=8;
      const [root,...chord]=CHORDS[i];
      // 蹦、恰、蹦、恰
      if(beat%8===0)section(beat?root+7:root,at,STEP*3.2,calm?.04:.085,{attack:.012,bright:600,spread:[-4,4],type:'triangle'});
      if(beat%8===4)chord.forEach(p=>section(p,at,STEP*1.8,calm?.012:.022,{attack:.01,bright:1900}));
      if(calm){melody(THEME[i],beat,(pitch,long)=>pluck(pitch,at,STEP*long*1.4,.035));return;}
      if(beat%8===0)drum(at,.36,110,50,.3);
      if([4,12,14].includes(beat))snare(at,beat===14?.06:.1);
      if(i===7&&beat>=8&&beat%2)snare(at,.07);
      if(i===0&&beat===0)crash(at,.07);
      melody(THEME[i],beat,(pitch,long)=>{
        brass(pitch,at,STEP*long*.92,.058);
        if(second){pluck(pitch+12,at,.5,.04,'sine');brass(pitch-12,at,STEP*long*.92,.03);}
      });
    }};
  }

  /* ── 神殿豎琴：多利安調式（古希臘用的音階），豎琴、笛子、手鼓 ── */
  function lyre(){
    const STEP=60/88/4;
    const CHORDS=[[38,62,65,69,74],[43,62,67,71,74],[36,60,64,67,72],[38,62,65,69,74],[41,60,65,69,72],[43,62,67,71,74],[45,60,64,69,72],[38,62,65,69,74]];
    const THEME=[
      [[0,81,8],[8,79,4],[12,77,4]],[[0,79,12],[12,74,4]],
      [[0,76,6],[6,77,2],[8,79,8]],[[0,74,14]],
      [[0,77,6],[6,79,2],[8,81,8]],[[0,83,8],[8,81,4],[12,79,4]],
      [[0,81,6],[6,79,2],[8,76,8]],[[0,74,14]]
    ];
    return {STEP,play(step,at,calm){
      const bar=Math.floor(step/16)%16,beat=step%16,i=bar%8;
      const [root,...chord]=CHORDS[i];
      if(beat===0){
        // 持續的低音
        section(38,at,STEP*16,.022,{attack:.5,bright:420,spread:[-6,6]});
        section(root+12,at,STEP*16,.018,{attack:.5,bright:600,type:'triangle'});
      }
      if(beat%2===0){
        const p=chord[[0,1,2,3,2,1,3,2][beat/2]];
        pluck(p,at,1.5,calm?.04:.07);
        pluck(p+12,at,.5,calm?.007:.014,'sine');
      }
      if(calm)return;
      if(beat===0)drum(at,.2,95,55,.35);
      if(beat===6||beat===10)burst(at,.07,.045,'bandpass',900);
      // 前 8 小節只有豎琴，之後笛子加入
      if(bar>=4&&bar<12||bar>=14)melody(THEME[i],beat,(pitch,long)=>flute(pitch,at,STEP*long,.065));
    }};
  }

  /* ── 像素冒險：方波旋律，像紅白機遊戲 ── */
  function pixel(){
    const STEP=60/140/4;
    const ROOTS=[45,41,48,43,45,41,43,45];
    const CHORDS=[[69,72,76],[65,69,72],[72,76,79],[67,71,74],[69,72,76],[65,69,72],[67,71,74],[69,72,76]];
    const THEME=[
      [[0,81,2],[2,84,2],[4,88,2],[8,84,2],[10,86,2],[12,88,4]],[[0,89,4],[4,86,2],[6,84,2],[8,81,6]],
      [[0,84,2],[2,88,2],[4,91,4],[8,88,2],[10,84,2],[12,86,4]],[[0,86,4],[4,83,2],[6,79,2],[8,86,6]],
      [[0,81,2],[2,81,2],[4,84,2],[6,88,2],[8,93,6],[14,91,2]],[[0,89,4],[4,88,4],[8,84,4],[12,86,4]],
      [[0,83,2],[2,86,2],[4,91,4],[8,89,2],[10,86,2],[12,83,4]],[[0,81,8],[10,76,2],[12,81,4]]
    ];
    const blip=(pitch,at,length,volume)=>section(pitch,at,length,volume,{attack:.004,bright:5200,spread:[0],type:'square'});
    return {STEP,play(step,at,calm){
      const bar=Math.floor(step/16)%16,beat=step%16,i=bar%8,second=bar>=8;
      if(beat%2===0)section(ROOTS[i]+(beat%4?12:0),at,STEP*1.5,calm?.035:.09,{attack:.004,bright:900,spread:[0],type:'triangle'});
      if(calm){if(beat%4===2)blip(CHORDS[i][(beat>>2)%3],at,STEP,.014);return;}
      if(beat%4===0)drum(at,.3,150,45,.2);
      if(beat===4||beat===12)snare(at,.1);
      if(beat%2)burst(at,.03,.03,'highpass',7000);
      // 快速分解和弦
      if(second)blip(CHORDS[i][step%3],at,STEP*.8,.016);
      melody(THEME[i],beat,(pitch,long)=>blip(pitch-12,at,STEP*long*.9,.05));
    }};
  }

  /* ── 星夜輕音：原本的柔和琶音 ── */
  function gentle(){
    const CHORDS=[[45,52,57,60,64],[41,48,53,57,60],[48,55,60,64,67],[43,50,55,59,62]];
    return {STEP:.51,play(step,at){
      const chord=CHORDS[Math.floor(step/8)%4],pitch=chord[[2,4,3,1,3,4,2,1][step%8]];
      pluck(pitch,at,.96,.09);
      pluck(pitch+12,at,.36,.025,'sine');
      if(step%8===0){
        section(chord[0],at,4.08,.03,{attack:.74,bright:1500,spread:[-3],type:'triangle'});
        section(chord[2],at,4.08,.024,{attack:.86,bright:1500,spread:[4],type:'triangle'});
      }
    }};
  }

  const score={epic,march,lyre,pixel,gentle}[musicChoice]();
  // 換歌時先淡出再拆掉
  score.stop=()=>{
    master.gain.setTargetAtTime(.0001,context.currentTime,.05);
    setTimeout(()=>master.disconnect(),400);
  };
  return score;
}

/* ── 「選配樂」視窗：點一首就立刻播放 ── */
(()=>{
  const entry=Object.assign(document.createElement('button'),{type:'button',id:'musicSetting',className:'utility'});
  document.querySelector('#settingsMenu').append(entry);
  const dialog=document.createElement('dialog');
  dialog.id='musicDialog';
  dialog.setAttribute('aria-labelledby','musicTitle');
  dialog.innerHTML='<div class="dialog-content"><h2 id="musicTitle">選配樂</h2><p class="sub">點一首就能試聽。</p><div class="music-list">'+
    MUSIC_STYLES.map(s=>'<button type="button" class="btn" data-music="'+s.id+'"><b>'+s.name+'</b><span>'+s.note+'</span></button>').join('')+
    '</div><div class="actions"><button type="button" class="btn gold" data-music-close>就用這首</button></div></div>';
  document.body.append(dialog);

  function paint(){
    entry.textContent='♫ 配樂：'+MUSIC_STYLES.find(s=>s.id===musicChoice).name;
    dialog.querySelectorAll('[data-music]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.music===musicChoice)));
  }
  entry.addEventListener('click',()=>{paint();dialog.showModal();});
  dialog.addEventListener('click',e=>{
    if(e.target.closest('[data-music-close]')){dialog.close();return;}
    const pick=e.target.closest('[data-music]');
    if(!pick)return;
    musicChoice=pick.dataset.music;
    try{localStorage.setItem(MUSIC_KEY,musicChoice);}catch{}
    paint();
    // 原本靜音的話順便打開，才聽得到
    if(!state.audio)document.querySelector('#audioSetting').click();
    voyageAudio.changeMusic();
  });
  paint();
})();
