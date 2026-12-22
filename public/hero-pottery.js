/* 玩家角色的古典版畫版：墨線加斜線排線、羊皮紙色，和十二位宮殿角色同一個畫風。（檔名沿用 hero-pottery，函式仍叫 potteryHero）
   三種造型：0 山風斗篷、1 赤陶旅裝、2 月桂長袍。向量繪製，放多大都清楚。 */
function potteryHero(n){
  const k=[0,1,2].includes(n)?n:0;
  const O='#f6ebcb',D='url(#hxA)',DD='#4a2e12',INK='#2a1808',GOLD='#d9b765',S='#33200e';
  const part=(d,fill,w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+S+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
  const line=(d,col=DD,w=1.6)=>'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const dot=(x,y,r,fill,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+S+'" stroke-width="'+w+'"/>';
  const spark=(x,y,s)=>'<path d="M'+x+' '+(y-s)+' '+(x+s*.28)+' '+(y-s*.28)+' '+(x+s)+' '+y+' '+(x+s*.28)+' '+(y+s*.28)+' '+x+' '+(y+s)+' '+(x-s*.28)+' '+(y+s*.28)+' '+(x-s)+' '+y+' '+(x-s*.28)+' '+(y-s*.28)+'Z" fill="'+S+'"/>';

  // 身後的東西（斗篷）
  const behind=k===0?part('M72 76C54 102 50 150 54 188L78 170L122 170L146 188C150 150 146 102 128 76Z',D):'';

  // 身體
  const body=k===2?
    part('M78 78C88 71 112 71 122 78L134 190H66Z',O)+
      line('M92 96L84 186M104 100V188M116 96L124 186')+
      part('M66 176H134V190H66Z',DD,1.6)+
      line('M70 183H80V180H90V183H100V180H110V183H120V180H130V183',S,1.4):
    part('M78 78C88 71 112 71 122 78L128 120L125 152H75L72 120Z',O)+
      line('M92 90L90 150M108 90L110 150')+
      part('M73 112H127V122H73Z',DD,1.6)+dot(100,117,4.5,GOLD,1)+
      part('M84 150H97L96 182H83Z',O)+part('M103 150H116L117 182H104Z',O)+
      line('M90 160V176M110 160V176')+
      part('M79 182H98L101 191H77Z',INK,1.8)+part('M102 182H121L123 191H99Z',INK,1.8);

  // 手臂與手上的東西
  const armL=part('M78 80C67 86 65 106 67 126L77 126C77 110 81 96 86 86Z',O)+dot(72,130,5.5,O,1.6);
  const armR=k===0?
    part('M122 80C134 86 144 102 146 118L137 122C134 108 126 98 118 88Z',O)+dot(146,121,5.5,O,1.6):
    part('M122 80C134 86 138 102 136 120L127 120C128 104 124 94 118 86Z',O)+dot(131,124,5.5,O,1.6);
  const prop=[
    // 登山杖
    '<path d="M152 30L146 192" stroke="'+DD+'" stroke-width="6" stroke-linecap="round"/><path d="M152 30L146 192" stroke="'+GOLD+'" stroke-width="2.4" stroke-linecap="round"/>'+dot(152,28,6,GOLD,1.2),
    // 羅盤、圍巾、側背包
    part('M82 78C92 88 108 88 118 78L122 90C108 100 92 100 78 90Z',GOLD,1.6)+line('M84 82L122 150',DD,2.4)+part('M116 138H142V158H116Z',DD,1.8)+
      dot(136,108,11,GOLD,1.4)+dot(136,108,7.5,INK,1)+line('M136 102L139 108L136 114L133 108Z',O,1.4),
    // 卷軸
    part('M134 84H144V132H134Z',GOLD,1.8)+'<ellipse cx="139" cy="84" rx="6.5" ry="3.2" fill="'+DD+'" stroke="'+S+'" stroke-width="1.4"/><ellipse cx="139" cy="132" rx="6.5" ry="3.2" fill="'+DD+'" stroke="'+S+'" stroke-width="1.4"/>'+line('M137 92H141M137 100H141M137 108H141',DD,1.4)
  ][k];

  // 頭、臉、頭髮
  const neck=part('M93 66H107V78H93Z',D,1.6);
  const hairBack=k===1?part('M118 38C136 40 142 60 134 82C131 70 126 62 120 56Z',INK,1.8):'';
  const head=part('M80 50C80 34 90 28 100 28C110 28 120 34 120 50C120 64 110 72 100 72C90 72 80 64 80 50Z',O)+
    dot(79,52,4,O,1.6)+dot(121,52,4,O,1.6)+
    '<ellipse cx="92" cy="50" rx="2.6" ry="3.3" fill="'+INK+'"/><ellipse cx="108" cy="50" rx="2.6" ry="3.3" fill="'+INK+'"/>'+
    line('M87 43Q92 40 97 43M103 43Q108 40 113 43',INK,1.6)+line('M100 52V58',DD,1.4)+line('M94 63Q100 67 106 63',DD,1.8)+
    '<ellipse cx="86" cy="58" rx="4" ry="2.4" fill="#b98a45" opacity=".45"/><ellipse cx="114" cy="58" rx="4" ry="2.4" fill="#b98a45" opacity=".45"/>';
  const hair=k===2?
    part('M80 48C78 28 92 22 100 22C112 22 122 28 120 48C116 38 108 33 100 33C92 33 84 38 80 48Z',INK,1.8)+dot(100,20,8,INK,1.6):
    part('M80 48C78 28 92 24 100 24C112 24 122 30 120 48C116 38 108 33 100 33C92 33 84 38 80 48Z',INK,1.8);
  // 月桂冠
  let laurel='';
  if(k===2)for(let i=0;i<9;i++){
    const a=(200+i*17)*Math.PI/180,x=100+23*Math.cos(a),y=48+23*Math.sin(a),r=a*180/Math.PI;
    laurel+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="2.6" ry="6" transform="rotate('+r.toFixed(0)+' '+x.toFixed(1)+' '+y.toFixed(1)+')" fill="'+DD+'"/>';
  }

  const stars=spark(28,34,8)+spark(172,60,6)+spark(30,150,5)+spark(172,168,7);
  return '<svg viewBox="0 0 200 200" role="img" aria-hidden="true" focusable="false"><defs><pattern id="hxA" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#f1e2b9"/><path d="M0 2.5H5" stroke="#6b4a22" stroke-width=".9"/></pattern></defs>'+stars+behind+hairBack+body+armL+neck+head+hair+laurel+armR+prop+'</svg>';
}
