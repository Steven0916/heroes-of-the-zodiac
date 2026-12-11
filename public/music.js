/* 史詩熱血配樂（原創，由瀏覽器即時合成）：戰鼓、弦樂節奏、號角主旋律、合唱鋪底。
   D 小調，每分鐘 132 拍，24 小節循環：主題 8 小節 → 高潮 8 小節 → 蓄力 8 小節。 */
function createEpicScore(context,output){
  const STEP=60/132/4; // 一個十六分音符的秒數
  const hz=n=>440*2**((n-69)/12);

  // 壓縮器讓鼓和號角一起響時不會破音
  const press=context.createDynamicsCompressor();
  press.threshold.value=-18;press.ratio.value=5;press.attack.value=.004;press.release.value=.22;
  const master=context.createGain();
  master.gain.value=.9;
  press.connect(master).connect(output);

  const noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;

  // 和弦：[低音, 和弦音…]
  const CHORDS=[
    [38,62,65,69],[34,58,62,65],[41,60,65,69],[36,60,64,67],
    [38,62,65,69],[34,58,62,65],[43,58,62,67],[33,57,61,64]
  ];
  // 號角主旋律，每小節：[第幾格, 音高, 幾格長]
  const THEME=[
    [[0,74,6],[6,69,2],[8,74,4],[12,77,4]],
    [[0,77,6],[6,74,2],[8,70,8]],
    [[0,72,4],[4,77,4],[8,81,6],[14,79,2]],
    [[0,79,8],[8,76,4],[12,72,4]],
    [[0,74,6],[6,77,2],[8,81,4],[12,86,4]],
    [[0,82,6],[6,81,2],[8,77,8]],
    [[0,79,4],[4,82,4],[8,79,4],[12,74,4]],
    [[0,76,4],[4,81,4],[8,85,8]]
  ];

  function envelope(at,attack,length,volume){
    const g=context.createGain();
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+attack);
    g.gain.setTargetAtTime(volume*.6,at+attack,length*.35);
    g.gain.setTargetAtTime(.0001,at+length*.85,length*.09);
    g.connect(press);
    return g;
  }
  // 幾個微微走音的鋸齒波疊起來，聽起來像一整個聲部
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
  const brass=(pitch,at,length,volume)=>section(pitch,at,length,volume,{attack:.045,open:500,bright:2900,spread:[-9,0,9]});
  const strings=(pitch,at,volume)=>section(pitch,at,STEP*1.7,volume,{attack:.008,bright:2100});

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
  // 大鼓：音高快速往下掉，加一下鼓皮的聲音
  function taiko(at,volume){
    const o=context.createOscillator(),g=context.createGain();
    o.frequency.setValueAtTime(130,at);
    o.frequency.exponentialRampToValueAtTime(43,at+.16);
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+.006);
    g.gain.exponentialRampToValueAtTime(.0001,at+.46);
    o.connect(g).connect(press);o.start(at);o.stop(at+.5);
    burst(at,.09,volume*.35,'lowpass',900);
  }
  const snare=(at,volume)=>burst(at,.11,volume,'bandpass',1900);
  const crash=(at,volume)=>burst(at,1.7,volume,'highpass',4200,.008);

  // calm：在宮殿裡聽故事、解謎時，只留弦樂和輕鼓，不干擾思考
  function play(step,at,calm){
    const bar=Math.floor(step/16)%24,beat=step%16,part=Math.floor(bar/8),i=bar%8;
    const [root,...chord]=CHORDS[i];

    if(beat===0){
      // 合唱鋪底
      chord.forEach(p=>section(p,at,STEP*16,calm?.012:.016,{attack:.35,bright:1300,spread:[-11,11],type:'sawtooth'}));
      if(i===0&&!calm)crash(at,.11);
    }
    // 弦樂：不停往前推的節奏
    if(beat%2===0){
      const order=[0,1,2,1,0,2,1,2];
      const accent=beat===0||beat===6||beat===12;
      strings(chord[order[beat/2]],at,calm?(accent?.026:.017):(accent?.05:.03));
    }else if(!calm&&part===1)strings(chord[0]+12,at,.016);
    // 低音
    const bassBeats=calm?[0,8]:[0,3,6,8,11,14];
    if(bassBeats.includes(beat))section(root,at,STEP*(calm?6:2.6),calm?.04:.085,{attack:.012,bright:520,spread:[-4,4]});

    if(calm){
      if(beat===0)taiko(at,.12);
      return;
    }
    // 戰鼓
    const hits=part===1?[0,3,6,8,10,11,14]:[0,6,8,11];
    if(hits.includes(beat))taiko(at,beat===0||beat===8?.5:.3);
    if(beat===4||beat===12)snare(at,.12);
    // 每段最後一小節鼓聲滾奏，帶進下一段
    if(i===7&&beat>=8){snare(at,.04+(beat-8)*.017);snare(at+STEP/2,.03+(beat-8)*.012);if(beat>=12)taiko(at,.26);}

    if(part<2){
      for(const [when,pitch,long] of THEME[i])if(when===beat){
        brass(pitch-12,at,STEP*long,.055);
        brass(pitch,at,STEP*long,part===1?.045:.026);
        if(part===1)brass(pitch-5,at,STEP*long,.02);
      }
    }else if(beat===0||beat===10){
      // 蓄力段：低沉的號角長音
      brass(chord[0]-12,at,STEP*(beat?5:8),.05);
      brass(chord[2]-12,at,STEP*(beat?5:8),.036);
    }
  }
  return {play,STEP};
}
