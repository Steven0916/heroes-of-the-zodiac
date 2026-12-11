/* 朗讀：自動挑裝置上最自然的中文語音，可在頁尾「朗讀設定」更換聲音和語速。 */
const narrator=(()=>{
  const KEY='heroes-of-the-zodiac-voice';
  let prefs={name:'',rate:1,gender:'female',style:''};
  try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY))};}catch{}
  const synth=window.speechSynthesis;

  // 分數越高越優先：台灣中文 > 其他中文；自然語音 > 舊式合成音
  function score(v){
    const lang=v.lang.replace('_','-').toLowerCase();
    let n=lang==='zh-tw'?100:lang.startsWith('zh-hant')?80:lang==='zh-hk'?20:40;
    if(/natural|neural/i.test(v.name))n+=60;
    if(/online|google|siri|premium|enhanced|增強|高品質/i.test(v.name))n+=35;
    if(/hsiaochen|hsiaoyu|曉臻|曉雨|meijia|mei-jia|美佳/i.test(v.name))n+=15;
    if(/compact|espeak/i.test(v.name))n-=50;
    return n;
  }
  const voices=()=>(synth?.getVoices()||[]).filter(v=>/^(zh|cmn)/i.test(v.lang)).sort((a,b)=>score(b)-score(a));
  // 瀏覽器不提供性別資訊，用常見的男聲名稱判斷
  const isMale=v=>/yunjhe|雲哲|云哲|zhiwei|yunxi|云希|yunjian|云健|yunyang|云扬|yunxia|云夏|wanlung|雲龍|kangkang|danny|\bmale\b|男/i.test(v?.name||'');
  const bestFor=gender=>voices().find(v=>isMale(v)===(gender==='male'));
  const chosen=()=>{const list=voices();return list.find(v=>v.name===prefs.name)||bestFor(prefs.gender)||list[0]||null;};
  // 男聲角色：優先用指定的聲音，裝置沒有時用其他男聲，靠音調和語速做出差別
  const MALE_STYLES=[
    {id:'brother',label:'親切大哥哥',hint:'台灣口音',match:/yunjhe|雲哲|zhiwei/i,pitch:1,rate:1},
    {id:'kid',label:'活潑少年',hint:'輕快、音調高',match:/yunxia|云夏/i,pitch:1.22,rate:1.08},
    {id:'sunny',label:'陽光青年',hint:'明亮自然',match:/yunxi(?!a)|云希/i,pitch:1.08,rate:1},
    {id:'hero',label:'熱血勇士',hint:'有力、節奏快',match:/yunjian|云健/i,pitch:.9,rate:1.14},
    {id:'anchor',label:'沉穩主播',hint:'字正腔圓',match:/yunyang|云扬/i,pitch:.92,rate:.95},
    {id:'elder',label:'神話老爺爺',hint:'低沉、慢慢說',match:/yunjhe|雲哲|zhiwei/i,pitch:.65,rate:.8}
  ];
  const styleNow=()=>prefs.gender==='male'?MALE_STYLES.find(s=>s.id===prefs.style):null;
  const voiceFor=style=>voices().find(v=>style.match.test(v.name))||bestFor('male');
  // 裝置沒有男聲時，把聲音壓低來模擬
  const pitchFor=voice=>{
    const style=styleNow();
    if(prefs.gender==='male')return (style?.pitch??1)*(isMale(voice)?1:.65);
    return /natural|neural|online|google/i.test(voice?.name||'')?1:1.06;
  };

  // 一句一句念：停頓自然，長文章也不會念到一半中斷
  const sentences=text=>(text.match(/[^。！？!?\n]+[。！？!?」』]*/g)||[text]).map(s=>s.trim()).filter(Boolean);

  let current=0,keep=[];
  function stop(){current++;keep=[];synth?.cancel();voyageAudio.duck(false);}
  function speak(text){
    if(!synth){notice('此瀏覽器目前無法朗讀，請閱讀畫面文字。');return;}
    stop();
    const turn=current,voice=chosen(),parts=sentences(text);
    keep=parts.map((part,i)=>{
      const u=new SpeechSynthesisUtterance(part);
      if(voice)u.voice=voice;
      u.lang=voice?.lang||'zh-TW';
      u.rate=prefs.rate*.95*(styleNow()?.rate??1);
      u.pitch=pitchFor(voice);
      u.onstart=()=>{if(turn===current)voyageAudio.duck(true);};
      u.onend=()=>{if(turn===current&&i===parts.length-1)voyageAudio.duck(false);};
      u.onerror=e=>{
        if(turn!==current||['canceled','interrupted'].includes(e.error))return;
        stop();notice('目前無法朗讀，請閱讀畫面文字。');
      };
      return u;
    });
    keep.forEach(u=>synth.speak(u));
  }

  // 設定視窗
  const dialog=document.createElement('dialog');
  dialog.id='voiceDialog';
  dialog.setAttribute('aria-labelledby','voiceTitle');
  dialog.innerHTML='<h2 id="voiceTitle">朗讀設定</h2><div class="voice-gender" role="group" aria-label="選擇男聲或女聲"><button type="button" class="btn" data-gender="female">女聲</button><button type="button" class="btn" data-gender="male">男聲</button></div><div class="male-styles" role="group" aria-label="選擇男聲角色" hidden>'+MALE_STYLES.map(s=>'<button type="button" class="btn" data-style="'+s.id+'"><b>'+s.label+'</b><small>'+s.hint+'</small></button>').join('')+'</div><label>聲音<select data-id="voice"></select></label>'+
    '<label>語速<select data-id="rate"><option value="0.8">慢一點</option><option value="1">一般</option><option value="1.2">快一點</option></select></label>'+
    '<p class="voice-note"></p><div class="actions"><button type="button" class="btn gold" data-id="test">試聽</button><button type="button" class="btn quiet" data-id="close">完成</button></div>';
  document.body.append(dialog);
  const $=k=>dialog.querySelector('[data-id="'+k+'"]');
  function fill(){
    const list=voices();
    $('voice').replaceChildren(...(list.length?list.map((v,i)=>new Option(v.name.replace(/^Microsoft /,'')+(i===0?'（推薦）':''),v.name)):[new Option('裝置預設聲音','')]));
    $('voice').value=chosen()?.name||'';
    $('rate').value=String(prefs.rate);
    dialog.querySelectorAll('[data-gender]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gender===prefs.gender)));
    dialog.querySelector('.male-styles').hidden=prefs.gender!=='male';
    dialog.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===prefs.style)));
    dialog.querySelector('.voice-note').textContent=prefs.gender==='male'&&!isMale(chosen())?'這個裝置沒有中文男聲，目前用壓低音調的方式模擬。改用 Microsoft Edge 可以聽到真正的男聲。':
      list.length?'可選的聲音依裝置而不同。用 Microsoft Edge 通常有最自然的中文語音。':'這個裝置找不到中文語音，可到系統設定安裝，或改用 Microsoft Edge。';
  }
  const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{}};
  $('rate').onchange=()=>{prefs.rate=Number($('rate').value);store();};
  $('voice').onchange=()=>{
    prefs.name=$('voice').value;
    const picked=voices().find(v=>v.name===prefs.name);
    if(picked)prefs.gender=isMale(picked)?'male':'female';
    prefs.style='';
    store();fill();
  };
  const sample=()=>speak('你好，我是雅典娜的貓頭鷹。我們一起尋回十二道星光吧！');
  $('test').onclick=sample;
  // 按男聲／女聲：換成那個性別最好的聲音並試聽
  dialog.querySelectorAll('[data-gender]').forEach(b=>b.onclick=()=>{
    prefs.gender=b.dataset.gender;
    prefs.style=prefs.gender==='male'?'brother':'';
    prefs.name=(styleNow()?voiceFor(styleNow()):bestFor(prefs.gender))?.name||'';
    store();fill();sample();
  });
  dialog.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{
    prefs.gender='male';
    prefs.style=b.dataset.style;
    prefs.name=voiceFor(styleNow())?.name||'';
    store();fill();sample();
  });
  $('close').onclick=()=>{stop();dialog.close();};
  synth?.addEventListener?.('voiceschanged',()=>{if(dialog.open)fill();});

  const entry=Object.assign(document.createElement('button'),{type:'button',className:'utility',id:'voiceSetting',textContent:'◖ 朗讀設定'});
  document.querySelector('#requestReset').before(entry);
  entry.onclick=()=>{fill();dialog.showModal();};
  voices();
  return {speak,stop,voices};
})();
