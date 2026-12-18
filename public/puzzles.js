/* Three stages per port. The last eight revisit a growing stretch of the route. */
const puzzlePaths=[
  ['connect','myth','season'],['connect','fill','myth'],['connect','fill','identify'],['connect','myth','season'],
  ['fill','identify','bright'],['fill','season','extra'],['fill','myth','bright'],['fill','identify','extra'],
  ['fill','season','bright'],['fill','identify','extra'],['fill','season','bright'],['fill','identify','extra']
];
const puzzleNames={connect:'連星星',fill:'補星星',identify:'辨識星座',observe:'觀測推理',order:'黃道排序',bright:'找最亮的星',extra:'找小搗蛋星',season:'季節配對',myth:'神話問答'};
const directions=[
  ['冬季夜晚，已找到金牛座。牡羊座在金牛座的哪一側？','西側','牡羊、金牛依序相鄰。','牡羊座在金牛座以西。'],
  ['冬季夜晚，用牡羊座當起點。往哪一側尋找金牛座？','東側','想想牡羊和金牛在同一帶天空的位置。','金牛座在牡羊座以東。'],
  ['冬季夜晚，站在獵戶座的方向找相伴的亮星，要往哪一方找雙子座？','東北方','從獵戶座找北河二與北河三。','雙子座位於獵戶座的東北方。'],
  ['春季夜晚，已看見獅子座。從獅子座的哪一側找巨蟹座？','西側','巨蟹座在雙子座與獅子座之間。','巨蟹座位於獅子座以西，且星光比較暗。'],
  ['春季夜晚，已找到巨蟹座。從哪一側找獅子座？','東側','同一帶天空裡，獅子座接近處女座。','獅子座在巨蟹座以東。'],
  ['春季夜晚，看到獅子座後，從哪一側找處女座？','東側','處女座在獅子座和天秤座之間，可用角宿一當線索。','處女座在獅子座以東。'],
  ['初夏夜晚，看到處女座後，哪一側是天秤座？','東側','想想角宿一和心宿二之間的位置。','天秤座位於處女座以東。'],
  ['夏季夜晚，已辨認天秤座。要從哪一側找心宿二？','東側','心宿二是天蠍座的亮星。','天蠍座在天秤座以東。'],
  ['夏季夜晚，已找到天蠍座。從它的哪一側找射手座的茶壺？','東側','茶壺在更接近銀河中心的一帶。','射手座在天蠍座和蛇夫座的東方。'],
  ['秋季夜晚，已找到水瓶座。從哪一側找摩羯座？','西側','摩羯座在射手座與水瓶座之間。','摩羯座位於水瓶座以西。'],
  ['秋季夜晚，找到飛馬座大四邊形後，朝哪一方找水瓶座？','南方','用大四邊形的邊當作起點。','水瓶座在飛馬座大四邊形的南方一帶。'],
  ['秋季夜晚，已找到水瓶座。從哪一側找雙魚座？','東側','雙魚座在水瓶座與牡羊座之間。','雙魚座位於水瓶座以東。']
];
const skyClues=[
  '主要星點像一段短折線。','找有 V 字形臉部的輪廓。','看哪兩顆星像並肩站立。','觀察星線在哪裡分叉。','找像反寫問號的頭部。','找出代表穀穗亮星附近的星線。','看星點如何形成秤盤般的斜邊。','看星線有沒有彎鉤般的尾巴。','找壺嘴、壺蓋與把手構成的茶壺。','看輪廓是否像扁扁的三角。','找像罐口和流水的星線。','找兩串星帶的交會處。'
];
const mythHints={0:'回想飛羊怎麼讓兩個孩子坐穩。',1:'想想在海邊遇見白牛、後來決定渡海的人。',3:'回想來客踏進泥地時，大螃蟹在擔心什麼。',6:'回想女神讓兩個孩子在秤果實以前先做什麼。'};
const A='ABCD';
const freshWork=()=>({step:0,mistakes:0,hints:0,done:false,rating:0,reveal:false});
const mix=(items,seed)=>{
  const order=[...items];
  for(let i=order.length-1;i>0;i--){
    seed=(seed*9301+49297)%233280;
    const k=seed%(i+1);
    [order[i],order[k]]=[order[k],order[i]];
  }
  return order;
};
function puzzleFor(u,index){
  const type=puzzlePaths[u.i][index],seed=(u.i+5)*47+index*11;
  if(type==='connect')return {type,u,prompt:'用手指依數字順序拖過星星（一顆一顆點也可以），連出'+u.name+'的輪廓。',explain:u.clue};
  if(type==='fill'){
    const n=u.points.length;
    const targets=[u.bright,...Array.from({length:n},(_,i)=>(u.bright+2+i)%n).filter(i=>i!==u.bright)].slice(0,u.i<5?1:u.i<9?2:3);
    return {type,u,prompt:'比對原圖，把 '+targets.length+' 顆缺星補回正確的位置。',targets,seed,explain:'星圖已恢復。這個形狀是'+u.name+'的辨認線索。'+u.clue};
  }
  if(type==='myth'){
    const {prompt,options,answer}=u.myth;
    return {type,u,prompt,options,answer,hint:mythHints[u.i]??'回想宮殿角色說過的話。',explain:u.takeaway};
  }
  if(type==='observe'){
    const [prompt,right,hint,explain]=directions[u.i];
    const wrong=right.endsWith('側')?['東側','西側','和它的位置相同']:['東北方','西北方','南方','北方'];
    const options=mix([right,...wrong.filter(x=>x!==right).slice(0,2)],seed);
    return {type,u,prompt,options,answer:options.indexOf(right),hint,explain};
  }
  if(type==='identify'){
    const target=u.i<4?u:islands[u.i-2],pool=[target,u,...islands.slice(0,u.i+1).reverse()];
    const options=mix([...new Set(pool)].slice(0,3).map(v=>v.name),seed);
    return {type,u,target,prompt:'這一張星點圖屬於哪個星座？',options,answer:options.indexOf(target.name),hint:skyClues[target.i],explain:'這是'+target.name+'的星圖。'+target.clue+' 代表亮星是'+target.star+'。'};
  }
  if(type==='season'){
    // 季節配對：連結到真實的夜空，現在是什麼季節也順便告訴學生
    const seasons=['春','夏','秋','冬'],icons={春:'🌸',夏:'☀️',秋:'🍂',冬:'❄️'};
    const mine=u.season[0],month=new Date().getMonth()+1;
    const now=month>=3&&month<=5?'春':month<=8&&month>=6?'夏':month<=11&&month>=9?'秋':'冬';
    return {type,u,options:seasons.map(s=>icons[s]+' '+s+'天'),answer:seasons.indexOf(mine),prompt:'晚上抬頭看天空，什麼季節最容易找到「'+u.name+'」？',hint:'在「認星星」那一頁有寫最佳觀測時節喔。',explain:u.name+'在'+mine+'天的晚上最容易看到（'+u.season+'）。'+(mine===now?'現在剛好是'+mine+'天，今晚就可以去找找看！':'現在是'+now+'天，要等到'+mine+'天才容易看到喔。')};
  }
  if(type==='bright'){
    // 亮星挑戰：一眼就能比大小，不用背任何東西
    const rank=u.mags.map((m,i)=>i).sort((a,b)=>u.mags[a]-u.mags[b]),top=rank[0];
    let dim=rank.slice(1).filter(i=>u.mags[i]>=u.mags[top]+.4);
    if(dim.length<2)dim=rank.slice(1);
    const picks=mix([top,...mix(dim,seed).slice(0,2)],seed+5);
    const spots=picks.map(i=>({x:u.points[i][0],y:u.points[i][1],right:i===top}));
    return {type,u,spots,options:['A 星','B 星','C 星'],answer:picks.indexOf(top),prompt:'三顆星裡，哪一顆最亮？越亮的星，光芒越大、顏色越黃。',hint:'看哪一顆的光圈最大、最金黃。',explain:'最亮的是 '+A[picks.indexOf(top)]+' 星！亮星的光芒比較大。'+u.name+'的代表亮星是'+u.star+'。'};
  }
  if(type==='extra'){
    // 小搗蛋星：右邊的星圖偷偷多了一顆，和左邊比一比
    const spot=mix([[19,22],[77,25],[25,75],[76,76],[52,18],[50,80],[18,48],[84,51],[35,50],[65,50],[40,25],[60,75]],seed).find(([a,b])=>u.points.every(([px,py])=>Math.hypot(a-px,b-py)>=17))||[50,50];
    const real=mix(u.points.map((p,i)=>i),seed+9).slice(0,2).map(i=>({x:u.points[i][0],y:u.points[i][1],right:false}));
    const spots=mix([{x:spot[0],y:spot[1],right:true},...real],seed+3);
    return {type,u,spot,spots,options:['A 星','B 星','C 星'],answer:spots.findIndex(s=>s.right),prompt:'右邊的星圖偷偷混進一顆小搗蛋星！和左邊比一比，找出它。',hint:'看左邊的星圖，右邊哪一顆在左邊找不到？',explain:'多出來的是 '+A[spots.findIndex(s=>s.right)]+' 星。這就是'+u.name+'真正的樣子。'+u.clue};
  }
  const amount=u.i-1;
  const route=[...mix(islands.slice(0,u.i),seed).slice(0,amount-1),u].sort((a,b)=>a.i-b.i);
  return {type,u,route,options:mix(route,seed+61),prompt:'把 '+amount+' 座已到過的宮殿，依登宮順序排列。',explain:'正確順序為 '+route.map(v=>v.name).join(' → ')+'。登宮順序採用傳統十二星座順序。'};
}
function fillChoices(q,step){
  const target=q.targets[step],point=q.u.points[target];
  const [x,y]=point;
  const templates=[[x-23,y],[x+23,y],[x,y-27],[x,y+28],[19,22],[77,25],[25,75],[76,76],[52,18],[50,80],[18,48],[84,51]];
  const spots=[{x,y,right:true}];
  for(const [a,b] of mix(templates,q.seed+step*11)){
    if(a<12||a>88||b<12||b>86)continue;
    const separated=spots.every(s=>Math.hypot(a-s.x,b-s.y)>=20)&&q.u.points.every(([px,py])=>Math.hypot(a-px,b-py)>=12);
    if(separated)spots.push({x:a,y:b,right:false});
    if(spots.length===3)break;
  }
  return mix(spots,q.seed+step*29);
}
function correctChoice(q,step){
  if(q.type==='connect')return step;
  if(q.type==='fill')return fillChoices(q,step).findIndex(p=>p.right);
  if(q.type==='order')return q.options.indexOf(q.route[step]);
  return q.answer;
}
function goal(q){
  if(q.type==='connect')return q.u.points.length;
  if(q.type==='fill')return q.targets.length;
  if(q.type==='order')return q.route.length;
  return 1;
}
function gridPosition(x,y){
  return (y<37?'上':y>63?'下':'中')+(x<37?'左':x>63?'右':'央');
}
function hintFor(q,work,level){
  const step=work.step;
  if(q.type==='connect'){
    return level===1?'從已點亮的星繼續，找星點旁比上一個大 1 的數字。':'下一顆是第 '+(step+1)+' 顆。請找圖上的「'+(step+1)+'」。';
  }
  if(q.type==='fill'){
    const [x,y]=q.u.points[q.targets[step]];
    if(level===1)return '看上方參考圖，缺星位於約「'+gridPosition(x,y)+'」的區域。';
    const candidates=fillChoices(q,step),right=correctChoice(q,step);
    return '把候選縮小到 '+[right,(right+1)%candidates.length].sort().map(i=>A[i]).join(' 或 ')+'，再比對參考圖。';
  }
  if(q.type==='order'){
    const prior=q.route[step-1];
    if(level===1)return prior?'從'+prior.name+'依登宮順序往後找，只排列本題出現的星座。':'從這一組星座中，先找最早挑戰的一宮。';
    const choices=q.route.slice(step,step+2).map(v=>v.name);
    return choices.length>1?'下一格在「'+choices.join('」與「')+'」之間。回想哪一個比較早到達。':'只剩「'+choices[0]+'」，把它放入最後一格。';
  }
  if(level===1)return q.hint;
  const indexes=[q.answer,(q.answer+1)%q.options.length].sort();
  return '把答案縮小到「'+indexes.map(i=>q.options[i]).join('」或「')+'」。';
}
function chartLines(u,visible){
  return u.edges.filter(([a,b])=>visible(a)&&visible(b)).map(([a,b])=>{
    const [x1,y1]=u.points[a],[x2,y2]=u.points[b];
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#dfb87a" stroke-width="2" vector-effect="non-scaling-stroke"/>';
  }).join('');
}
// 越亮的星（視星等越小）畫得越大、越暖、光暈越強；暗星偏冷白
function starGlyph(u,i){
  const light=Math.max(0,Math.min(1,(4.8-u.mags[i])/3.8));
  const [star,halo,far]=light>.6?['#ffedbd','#ffd477cc','#e8a84a55']:light>.35?['#f2efe6','#e6e9ffaa','#8fa8ff33']:['#cbd8ff','#9db4ff77','#6f88e022'];
  return '<span class="glyph'+(light>.68?' major':'')+'" style="--d:'+(5+light*11).toFixed(1)+'px;--star:'+star+';--halo:'+halo+';--halo-far:'+far+';--beat:'+(1.7+(i*.43)%1.6).toFixed(2)+'s;--wait:-'+((i*.71)%2).toFixed(2)+'s"></span>';
}
function chartDots(u,visible=()=>true,numbered=false){
  return u.points.map(([x,y],i)=>visible(i)?'<span class="point" aria-hidden="true" style="left:'+x+'%;top:'+y+'%">'+starGlyph(u,i)+(numbered?'<small>'+(i+1)+'</small>':'')+'</span>':'').join('');
}
function puzzleChart(u,text,visible=()=>true){
  return '<div class="night-board compact" role="img" aria-label="'+text+'">'+spaceDots()+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+chartLines(u,visible)+'</svg>'+chartDots(u,visible)+'</div>';
}
function connectView(q,w){
  return '<div class="night-board connect" id="board" aria-label="有編號的星圖">'+spaceDots()+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+chartLines(q.u,i=>i<w.step)+'</svg>'+
    q.u.points.map(([x,y],i)=>'<button type="button" class="point '+(i<w.step?'done':'')+'" style="left:'+x+'%;top:'+y+'%;z-index:'+(q.u.points.length-i)+'" data-pick="'+i+'" aria-label="第 '+(i+1)+' 顆星" '+(i<w.step?'aria-disabled="true"':'')+'><span aria-hidden="true">'+starGlyph(q.u,i)+'</span><small aria-hidden="true">'+(i+1)+'</small></button>').join('')+'</div>';
}
function fillView(q,w){
  const hidden=new Set(q.targets.slice(w.step)),visible=i=>!hidden.has(i);
  const candidates=fillChoices(q,w.step);
  const markers=candidates.map(({x,y},i)=>'<span class="fill-marker" aria-hidden="true" style="left:'+x+'%;top:'+y+'%">'+A[i]+'</span>').join('');
  return '<div class="fill-grid"><div><h3>完整參考圖</h3>'+puzzleChart(q.u,'完整星圖，供比對')+'</div><div><h3>等待修復的星圖</h3><div class="night-board compact" aria-label="待修復星圖">'+spaceDots()+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+chartLines(q.u,visible)+'</svg>'+chartDots(q.u,visible)+markers+'</div></div></div><p class="sub">已補回 '+w.step+' / '+q.targets.length+' 顆。比較兩張圖，再選一個位置。</p>'+
    '<div class="choices horizontal">'+candidates.map(({x,y},i)=>'<button class="btn" type="button" data-pick="'+i+'">'+A[i]+' · '+gridPosition(x,y)+'</button>').join('')+'</div>';
}
function tagBoard(q,spot){
  const more=spot?'<span class="point extra-star" aria-hidden="true" style="left:'+spot[0]+'%;top:'+spot[1]+'%">'+starGlyph(q.u,Math.min(2,q.u.points.length-1))+'</span>':'';
  const tags=q.spots.map(({x,y},i)=>'<span class="pick-tag" aria-hidden="true" style="left:'+x+'%;top:'+y+'%">'+A[i]+'</span>').join('');
  return '<div class="night-board compact" aria-label="有 A B C 標記的星圖">'+spaceDots()+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+chartLines(q.u,()=>true)+'</svg>'+chartDots(q.u)+more+tags+'</div>';
}
function pickButtons(q){
  return '<div class="choices horizontal">'+q.options.map((s,i)=>'<button class="btn" type="button" data-pick="'+i+'">'+s+'</button>').join('')+'</div>';
}
function brightView(q){return tagBoard(q)+pickButtons(q);}
function extraView(q){
  return '<div class="fill-grid"><div><h3>原來的星圖</h3>'+puzzleChart(q.u,'原來的星圖，供比對')+'</div><div><h3>混進小搗蛋的星圖</h3>'+tagBoard(q,q.spot)+'</div></div>'+pickButtons(q);
}
function orderView(q,w){
  const placed=q.route.slice(0,w.step);
  return '<p class="sub">已排列 '+placed.length+' / '+q.route.length+' 座。</p><ol class="order-built" aria-label="已排列的星座">'+
    (placed.length?placed.map(u=>'<li>'+u.name+'</li>').join(''):'<li class="sub">尚未放置</li>')+'</ol><div class="choices horizontal">'+q.options.map((u,i)=>'<button class="btn" type="button" data-pick="'+i+'" '+(placed.includes(u)?'disabled':'')+'>'+u.name+'</button>').join('')+'</div>';
}
const starsLabel=n=>n?'★'.repeat(n)+'☆'.repeat(3-n):'尚無評價';
function puzzleSpeech(q,w){
  if(q.type==='fill')return q.prompt+'。候選位置。'+fillChoices(q,w.step).map(({x,y},i)=>A[i]+'，'+gridPosition(x,y)).join('。');
  if(q.type==='order')return q.prompt+'。可選星座。'+q.options.map(u=>u.name).join('、');
  return q.prompt+(q.options?'。選項。'+q.options.join('。'):'');
}
function puzzlePanel(u,chapter,feedback){
  const q=puzzleFor(u,chapter.puzzle),w=chapter.work;
  let body;
  if(w.done){
    body='<div class="result" id="puzzleResult"><p class="rating" aria-hidden="true">✦</p><b>你認識了！</b><p><strong>小知識</strong> '+q.explain+'</p></div><div class="actions">'+button('nextPuzzle',chapter.puzzle===2?'取得星光':'下一個小遊戲','gold')+read('你認識了！小知識。'+q.explain)+'</div>';
  }else{
    const layout={connect:connectView,fill:fillView,order:orderView,bright:brightView,extra:extraView}[q.type];
    const choices='<div class="choices">'+(q.options??[]).map((s,i)=>'<button class="btn" type="button" data-pick="'+i+'">'+escapeHtml(s)+'</button>').join('')+'</div>';
    body=(layout?layout(q,w):(q.target?puzzleChart(q.target,'辨識用的星圖'):'')+choices)+
      '<p class="feedback" id="islandFeedback" role="status">'+(feedback||(w.hints?hintFor(q,w,w.hints):''))+'</p><div class="actions">'+button('puzzleHint',w.hints===0?'貓頭鷹提示 · 看方向':w.hints===1?'貓頭鷹提示 · 縮小範圍':'重看提示','quiet')+read(puzzleSpeech(q,w))+(q.type==='myth'?button('reviewStory','再聽一次故事','quiet'):button('review','再看一次星星','quiet'))+'</div>';
  }
  return '<section class="panel" id="puzzle"><p class="eyebrow">小遊戲 '+(chapter.puzzle+1)+' / 3 · '+puzzleNames[q.type]+'</p><h2 tabindex="-1">'+q.prompt+'</h2>'+body+'</section>';
}
