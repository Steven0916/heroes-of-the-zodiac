/* 三位登山旅人：用向量圖畫成，放多大都清楚。想改配色改下面的 heroLooks。 */
const heroLooks=[
  { // 山風斗篷：短髮、長褲短靴、登山杖
    cloth:['#4a7f98','#234255'],trim:'#a9d8d6',hair:['#7a5133','#3f2718'],eye:'#3f6f8f',skin:['#f8d9bb','#dfa97f']
  },
  { // 赤陶旅裝：馬尾、圍巾、側背包、手持羅盤
    cloth:['#bd6a47','#7a3724'],trim:'#f2c08a',hair:['#a4532e','#5a2714'],eye:'#7a4524',skin:['#f6d2b0','#d99f73']
  },
  { // 月桂長袍：盤髮、月桂冠、長袍、卷軸
    cloth:['#648a5e','#304d33'],trim:'#cfe0a8',hair:['#44342c','#1d1512'],eye:'#4d6b3a',skin:['#f3cba6','#d09468']
  }
];
let heroSerial=0;
function heroSvg(n){
  const k=heroLooks[n]?n:0,look=heroLooks[k],id='h'+(++heroSerial);
  const url=g=>'url(#'+id+g+')';
  const grad=(g,[a,b],x2=.35)=>'<linearGradient id="'+id+g+'" x1="0" y1="0" x2="'+x2+'" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  const edge='stroke="#33221a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const shape=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+edge+' '+extra+'/>';
  const stroke=(d,color,w,op=1)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+op+'"/>';
  const cloth=url('c'),skin=url('s'),hair=url('r'),leather=url('l');
  const hand=(x,y)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="7" ry="8" fill="'+skin+'" '+edge+'/>';

  /* ── 腦後的頭髮 ── */
  const backHair=[
    shape('M69 62C63 36 82 22 102 23C126 24 138 42 132 66L128 84L119 76L80 78L72 82Z',hair),
    shape('M68 60C66 36 84 23 101 23C122 23 135 37 133 62L130 82L70 82Z',hair)+
      shape('M126 40C150 34 164 56 158 80C154 98 160 112 170 120C148 122 136 106 139 88C142 72 140 60 128 56Z',hair)+
      stroke('M136 46C150 56 150 76 146 92C145 102 150 110 158 115','#e8a070',1.6,.5),
    '<circle cx="101" cy="26" r="15" fill="'+hair+'" '+edge+'/>'+
      shape('M69 58C68 36 84 28 101 28C120 28 133 38 132 60C136 82 134 98 140 110C124 112 118 98 119 84L81 84C82 98 76 112 60 110C66 96 66 80 69 58Z',hair)
  ][k];

  /* ── 身後的斗篷 ── */
  const cape=[
    shape('M74 102C54 128 48 178 38 218C56 212 68 224 82 220L118 220C134 226 148 212 164 220C152 178 146 128 126 102Z',cloth)+
      stroke('M64 140C58 168 54 190 49 212M138 140C144 168 148 190 153 212','#0b1a24',3,.3),
    '',
    shape('M76 104C62 140 60 190 52 232C70 226 80 234 90 230L112 230C124 236 134 226 148 232C140 190 138 140 124 104Z',url('d'))
  ][k];

  /* ── 腿與鞋 ── */
  const boot=(x,dir)=>shape('M'+(x-9)+' 218H'+(x+9)+'L'+(x+9)+' 238C'+(x+9+dir*12)+' 240 '+(x+dir*18)+' 246 '+(x+dir*14)+' 249H'+(x-10)+'Z',leather)+
    stroke('M'+(x-8)+' 224H'+(x+8),'#e0b983',2.4,.8)+stroke('M'+(x-3)+' 230L'+(x+3)+' 234M'+(x+3)+' 230L'+(x-3)+' 234','#e0b983',1.2,.8);
  const sandal=(x,dir)=>shape('M'+(x-5)+' 216H'+(x+5)+'L'+(x+6)+' 241H'+(x-6)+'Z',skin)+
    shape('M'+(x-8)+' 240C'+(x+dir*6)+' 237 '+(x+dir*14)+' 242 '+(x+dir*14)+' 247H'+(x-8)+'Z',leather)+
    stroke('M'+(x-5)+' 226L'+(x+5)+' 232M'+(x+5)+' 226L'+(x-5)+' 232','#7a4f30',1.8);
  const legs=[
    shape('M80 170H120L116 222H104L100 188L96 222H84Z','#4b4a52')+boot(88,-1)+boot(112,1),
    shape('M84 176H98L96 222H85Z',skin)+shape('M102 176H116L115 222H104Z',skin)+boot(90,-1)+boot(110,1),
    sandal(89,-1)+sandal(111,1)
  ][k];

  /* ── 衣服 ── */
  const torso=[
    shape('M78 103C88 98 112 98 122 103L127 142L124 188C108 194 92 194 76 188L73 142Z',cloth)+
      shape('M91 101L100 122L109 101Z','#f1e6cf')+
      stroke('M100 122V188',look.trim,2.4)+stroke('M77 182C92 188 108 188 123 182',look.trim,3.2),
    shape('M80 103C90 98 110 98 120 103L125 145L134 190C112 200 88 200 66 190L75 145Z',cloth)+
      stroke('M69 184C90 193 110 193 131 184',look.trim,3.6)+stroke('M88 156L82 190M114 156L120 190','#4a1d10',2,.4),
    shape('M80 103C90 98 110 98 120 103L125 142L138 232C113 240 87 240 62 232L75 142Z','#efe6cd')+
      shape('M80 103L96 101L124 146L129 170L112 164L76 124Z',cloth)+
      stroke('M90 160L82 230M104 168L104 233M117 164L124 229','#a8997a',1.8,.7)+
      stroke('M65 227C88 235 112 235 135 227',look.trim,4)
  ][k];
  const belt=shape('M75 146C91 152 109 152 125 146L126 156C109 163 91 163 74 156Z',leather)+
    '<rect x="94" y="148" width="12" height="13" rx="2.5" fill="#e8c06a" '+edge+'/><rect x="97.5" y="151.5" width="5" height="6" rx="1" fill="#6b4a1c"/>';

  /* ── 手臂與手上的東西 ── */
  const sleeve=(d,fill)=>shape(d,fill);
  const arms=[
    // 左手垂放，右手握登山杖
    sleeve('M80 105C68 110 63 130 61 152L73 156L84 122Z',cloth)+shape('M61 150L73 154L70 170L60 167Z',skin)+hand(64,173)+
      stroke('M153 92L146 248','#33221a',7)+stroke('M153 92L146 248','#a8753f',4)+
      '<circle cx="153.5" cy="90" r="6" fill="#e8c06a" '+edge+'/>'+
      sleeve('M120 105C132 110 138 124 146 140L137 150C129 140 121 130 116 122Z',cloth)+hand(147,145),
    // 左手叉腰，右手托著羅盤
    sleeve('M81 105C68 110 60 128 59 140L70 144L84 122Z',cloth)+shape('M59 138L70 142L80 154L73 162Z',skin)+hand(78,156)+
      sleeve('M119 105C132 110 138 126 140 140L128 145L116 122Z',cloth)+shape('M139 137L130 144L142 148L152 140Z',skin)+hand(149,142)+
      '<circle cx="153" cy="128" r="13" fill="#e8c06a" '+edge+'/><circle cx="153" cy="128" r="9" fill="#f7efda"/>'+
      '<path d="M153 120L156 128L153 129L150 128Z" fill="#c0432c"/><path d="M153 136L150 128L153 127L156 128Z" fill="#33506b"/>',
    // 雙手捧著星圖卷軸
    sleeve('M80 105C66 114 62 134 66 150L90 152L90 140L78 136L86 118Z','#efe6cd')+
      sleeve('M120 105C134 114 138 134 134 150L110 152L110 140L122 136L114 118Z',cloth)+
      '<rect x="82" y="135" width="36" height="20" rx="3" fill="#f6e8c2" '+edge+'/>'+
      stroke('M89 149L96 141L104 147L111 140','#8a6a2c',1.4)+
      [[89,149],[96,141],[104,147],[111,140]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.8" fill="#8a6a2c"/>').join('')+
      '<rect x="78" y="132" width="6" height="26" rx="3" fill="#b9854a" '+edge+'/><rect x="116" y="132" width="6" height="26" rx="3" fill="#b9854a" '+edge+'/>'+
      hand(79,150)+hand(121,150)
  ][k];

  /* ── 衣服外的配件 ── */
  const extra=[
    // 背包肩帶與斗篷扣
    stroke('M81 106L88 146M119 106L112 146','#6e4a2c',5)+
      shape('M72 105C84 94 94 101 100 108C106 101 116 94 128 105C120 116 108 112 100 117C92 112 80 116 72 105Z',cloth)+
      '<circle cx="100" cy="111" r="5" fill="#e8c06a" '+edge+'/>',
    // 圍巾與側背包
    stroke('M118 108L74 164','#5c3a22',4.5)+
      shape('M60 160H84L86 182C80 187 66 187 59 182Z',leather)+shape('M59 160H85L82 170C75 174 68 174 62 170Z','#a9744a')+
      '<circle cx="72" cy="171" r="2.4" fill="#e8c06a"/>'+
      shape('M80 99C92 110 108 110 120 99L123 109C110 121 90 121 77 109Z',look.trim)+
      shape('M108 113L119 112L124 140L113 138Z',look.trim),
    // 肩上的星形別針
    '<path d="M84 104L86.5 110L93 110.5L88 114.5L90 121L84 117L78 121L80 114.5L75 110.5L81.5 110Z" fill="#e8c06a" '+edge+'/>'
  ][k];

  /* ── 臉 ── */
  const eye=x=>'<path d="M'+(x-7)+' 63Q'+x+' 56 '+(x+7)+' 63Q'+x+' 70 '+(x-7)+' 63Z" fill="#fff"/>'+
    '<circle cx="'+x+'" cy="63" r="4.3" fill="'+look.eye+'"/><circle cx="'+x+'" cy="63" r="2.1" fill="#1b100c"/><circle cx="'+(x+1.6)+'" cy="61.4" r="1.3" fill="#fff"/>'+
    stroke('M'+(x-7.5)+' 62.5Q'+x+' 55.5 '+(x+7.5)+' 62.5','#33221a',2);
  const face=shape('M92 86H108V101Q100 107 92 101Z',skin)+
    '<path d="M92 89Q100 97 108 89V93Q100 101 92 93Z" fill="#a8663f" opacity=".35"/>'+
    '<ellipse cx="72" cy="66" rx="5" ry="7.5" fill="'+skin+'" '+edge+'/><ellipse cx="128" cy="66" rx="5" ry="7.5" fill="'+skin+'" '+edge+'/>'+
    shape('M73 56C73 39 86 33 100 33C116 33 127 40 127 58C127 78 113 94 100 94C87 94 73 78 73 56Z',skin)+
    eye(88)+eye(112)+
    stroke('M81 54Q88 50.5 95 53.5M105 53.5Q112 50.5 119 54',look.hair[1],2.2)+
    stroke('M101 68Q99 74 97.5 75.5Q99.5 77 102 76','#b0714a',1.3)+
    stroke('M92.5 82Q100 87.5 107.5 82','#98463a',2)+
    '<ellipse cx="82" cy="75" rx="5.5" ry="3.2" fill="#e9775f" opacity=".32"/><ellipse cx="118" cy="75" rx="5.5" ry="3.2" fill="#e9775f" opacity=".32"/>';

  /* ── 前髮 ── */
  const frontHair=[
    shape('M71 62C66 38 82 25 102 26C122 26 134 39 129 62C126 54 123 50 119 47C112 52 100 52 94 46C90 52 83 55 76 53C74 56 72 59 71 62Z',hair)+
      stroke('M82 38Q94 30 108 33M96 44Q104 40 116 43','#c79466',1.6,.65),
    shape('M72 66C66 38 84 26 101 26C121 26 134 40 129 66C125 52 116 44 108 41C100 52 86 55 77 54C75 58 73 62 72 66Z',hair)+
      stroke('M80 42Q90 31 106 32M92 48Q103 44 108 37','#e8a070',1.6,.65)+
      '<circle cx="128" cy="45" r="4.5" fill="'+look.trim+'" '+edge+'/>',
    shape('M72 66C68 40 84 29 100 29C118 29 132 40 128 66C124 52 112 43 101 41C90 43 76 52 72 66Z',hair)+
      stroke('M80 46Q90 35 100 34Q110 35 120 46','#a58a74',1.4,.6)+
      stroke('M74 50Q100 26 126 50','#6f8f46',2)+
      [[76,47,-60],[82,41,-45],[90,36,-25],[110,36,25],[118,41,45],[124,47,60]].map(([x,y,a])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="3.4" ry="7" transform="rotate('+a+' '+x+' '+y+')" fill="'+look.trim+'" stroke="#4f6b30" stroke-width="1.2"/>').join('')+
      '<circle cx="100" cy="35" r="3.4" fill="#e8c06a" '+edge+'/>'
  ][k];

  return '<svg viewBox="0 0 200 260" aria-hidden="true" focusable="false"><defs>'+
    grad('c',look.cloth)+grad('d',[look.cloth[1],'#1d2f20'])+grad('s',look.skin,.2)+grad('r',look.hair,.5)+grad('l',['#8d5f3a','#4e3019'])+
    '</defs><ellipse cx="100" cy="249" rx="52" ry="7" fill="#000" opacity=".28"/>'+
    backHair+cape+legs+torso+(k===2?'':belt)+(k===2?stroke('M76 150C92 158 108 158 124 150','#e8c06a',4):'')+extra+arms+face+frontHair+
    '</svg>';
}
