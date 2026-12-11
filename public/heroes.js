/* 三位少年英雄（原創角色）：熱血動畫風格的星鎧、披風與小宇宙氣場。
   用向量圖畫成，放多大都清楚。想改配色改下面的 heroLooks。 */
const heroLooks=[
  { // 山風：藍披風、刺蝟短髮
    hair:['#8a5a34','#3d2414'],eye:'#2f6fd6',cape:['#3f86c9','#17365c'],aura:'#6fc8ff',gem:'#7fe3ff',
    back:'M58 70C44 42 66 16 92 20L88 6L108 18L120 4L124 22L146 14L140 32L158 38L143 48C152 64 148 84 140 92L60 94Z',
    front:'M62 66C60 40 78 26 100 26C126 26 142 42 139 68L128 52L126 70L112 46L106 66L96 44L82 68L80 52Z'
  },
  { // 赤焰：紅披風、飄逸長髮
    hair:['#e0603a','#7a1f12'],eye:'#b8431f',cape:['#d9533a','#5e1712'],aura:'#ff8f4d',gem:'#ffb15c',
    back:'M60 64C54 30 80 18 102 20C132 20 150 40 146 70C150 100 170 118 184 128C160 132 148 126 140 116C146 136 160 148 170 152C140 156 122 138 120 112L74 116C70 140 52 154 30 154C46 140 52 126 52 112C44 122 32 126 20 124C46 108 56 90 60 64Z',
    front:'M61 72C58 42 76 25 101 25C128 25 144 44 140 74C132 58 122 50 112 46C114 56 110 62 104 66C106 54 100 46 94 42C86 56 74 60 68 62C66 66 63 70 61 72Z'
  },
  { // 月桂：綠披風、高馬尾
    hair:['#3a3f66','#12142a'],eye:'#2f9a63',cape:['#4f9a62','#16381f'],aura:'#8ff0a4',gem:'#b6ff9c',
    back:'M60 76C52 40 74 22 100 22C128 22 148 40 142 78L136 98L64 98ZM128 34C160 14 188 38 180 74C176 98 184 112 192 120C164 122 150 100 154 76C157 56 146 44 132 46Z',
    front:'M61 70C58 40 78 26 101 26C126 26 143 42 140 70C128 62 120 50 118 42C106 56 86 62 70 60C67 64 64 68 61 70Z'
  }
];
let heroSerial=0;
function heroSvg(n){
  const look=heroLooks[n]||heroLooks[0],id='h'+(++heroSerial);
  const url=k=>'url(#'+id+k+')';
  const grad=(k,stops,x2=0,y2=1)=>'<linearGradient id="'+id+k+'" x1="0" y1="0" x2="'+x2+'" y2="'+y2+'">'+stops.map(([o,c])=>'<stop offset="'+o+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const gold=url('g'),line='stroke="#4a2b0c" stroke-width="2.2" stroke-linejoin="round"';
  // 左右對稱的部件畫一次，再鏡射到另一邊
  const both=s=>s+'<g transform="matrix(-1 0 0 1 200 0)">'+s+'</g>';
  const shine=d=>'<path d="'+d+'" fill="none" stroke="#fffbe6" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>';
  const eye=x=>'<g><path d="M'+(x-11)+' 73Q'+x+' 64 '+(x+11)+' 72L'+(x+8)+' 83Q'+x+' 88 '+(x-8)+' 83Z" fill="#fff"/>'+
    '<ellipse cx="'+x+'" cy="77" rx="6.6" ry="8.2" fill="'+look.eye+'"/><ellipse cx="'+x+'" cy="78" rx="3.2" ry="4.6" fill="#120a16"/>'+
    '<circle cx="'+(x+2.6)+'" cy="73.4" r="2.6" fill="#fff"/><circle cx="'+(x-2.6)+'" cy="81.4" r="1.2" fill="#fff"/>'+
    '<path d="M'+(x-12)+' 73Q'+x+' 63 '+(x+12)+' 72" fill="none" stroke="#2a150c" stroke-width="3.2" stroke-linecap="round"/></g>';
  return '<svg viewBox="0 0 200 260" aria-hidden="true" focusable="false"><defs>'+
    grad('g',[[0,'#fff6c9'],[.35,'#f7cf5e'],[.55,'#b9791f'],[.75,'#f3c553'],[1,'#8a5310']],.45,1)+
    grad('c',[[0,look.cape[0]],[1,look.cape[1]]])+
    grad('r',[[0,look.hair[0]],[1,look.hair[1]]])+
    grad('s',[[0,'#ffe3c4'],[1,'#eab38a']])+
    '<radialGradient id="'+id+'a"><stop offset="0" stop-color="'+look.aura+'" stop-opacity=".95"/><stop offset=".6" stop-color="'+look.aura+'" stop-opacity=".35"/><stop offset="1" stop-color="'+look.aura+'" stop-opacity="0"/></radialGradient></defs>'+
    // 小宇宙氣場
    '<g class="hero-aura"><ellipse cx="100" cy="138" rx="98" ry="122" fill="'+url('a')+'"/>'+
    '<path d="M100 6C128 52 176 56 166 112C190 104 186 150 172 168C196 176 168 232 140 240L60 240C32 232 4 176 28 168C14 150 10 104 34 112C24 56 72 52 100 6Z" fill="'+look.aura+'" opacity=".22"/></g>'+
    // 披風
    '<path class="hero-cape" d="M66 112C40 140 34 196 12 232C34 224 44 236 58 246C70 224 82 238 100 232C118 240 130 222 144 244C158 230 172 232 190 226C166 194 160 140 134 112Z" fill="'+url('c')+'" '+line+'/>'+
    '<path d="M70 130C62 164 56 200 46 226M132 130C142 164 144 200 156 226" fill="none" stroke="#000" stroke-width="4" opacity=".22"/>'+
    '<path d="'+look.back+'" fill="'+url('r')+'" '+line+'/>'+
    // 腿與脛甲
    both('<path d="M80 184L96 186L94 214L78 214Z" fill="#1d2440" '+line+'/><path d="M74 206L96 208L93 246L72 246Z" fill="'+gold+'" '+line+'/><path d="M71 244L94 244L96 255L64 255Z" fill="'+gold+'" '+line+'/><path d="M76 204L85 196L95 207L85 214Z" fill="'+gold+'" '+line+'/>'+shine('M80 218L78 238'))+
    // 手臂、護腕、拳頭
    both('<path d="M66 124L46 158L58 166L76 140Z" fill="#1d2440" '+line+'/><path d="M50 150L66 162L54 184L38 174Z" fill="'+gold+'" '+line+'/><circle cx="42" cy="186" r="10" fill="'+url('s')+'" '+line+'/>'+shine('M52 158L44 171'))+
    // 軀幹與胸甲
    '<path d="M76 112H124L128 180H72Z" fill="#1d2440" '+line+'/>'+
    '<path d="M70 112L100 122L130 112L124 150L100 166L76 150Z" fill="'+gold+'" '+line+'/>'+
    '<path d="M82 156L100 168L118 156L115 174L100 180L85 174Z" fill="'+gold+'" '+line+'/>'+
    shine('M78 119L84 144')+shine('M108 124L122 119')+
    '<path d="M100 128L110 140L100 154L90 140Z" fill="'+look.gem+'" '+line+'/><path d="M100 133L104 140L100 141L96 138Z" fill="#fff"/>'+
    // 腰帶與裙甲
    '<path d="M72 174H128L130 186H70Z" fill="'+gold+'" '+line+'/>'+
    both('<path d="M71 185L92 185L86 212L62 204Z" fill="'+gold+'" '+line+'/>'+shine('M74 190L69 201'))+
    '<path d="M90 185H110L108 208L100 220L92 208Z" fill="'+gold+'" '+line+'/><circle cx="100" cy="180" r="5" fill="'+look.gem+'" '+line+'/>'+
    // 大肩甲
    both('<path d="M78 108C62 98 40 100 24 90C26 112 36 128 52 136C64 140 76 132 82 122Z" fill="'+gold+'" '+line+'/><path d="M72 106C60 92 48 88 40 74C36 90 40 102 52 110Z" fill="'+gold+'" '+line+'/><path d="M36 112C46 124 58 128 74 120" fill="none" stroke="#7a4a0e" stroke-width="2"/>'+shine('M34 100C46 108 60 106 70 111')+'<circle cx="58" cy="120" r="4.5" fill="'+look.gem+'" '+line+'/>')+
    // 頭
    '<path d="M90 96H110V114L100 120L90 114Z" fill="'+url('s')+'"/>'+
    '<path d="M65 62C65 38 82 32 100 32C120 32 135 40 135 64C135 88 118 106 100 108C82 106 65 86 65 62Z" fill="'+url('s')+'" '+line+'/>'+
    eye(84)+eye(116)+
    '<path d="M72 63L93 67M128 63L107 67" stroke="'+look.hair[1]+'" stroke-width="3.6" stroke-linecap="round"/>'+
    '<path d="M100 84L97 90L101 91" fill="none" stroke="#b8774f" stroke-width="1.8" stroke-linecap="round"/>'+
    '<path d="M91 97Q101 103 110 96" fill="none" stroke="#7c3526" stroke-width="2.6" stroke-linecap="round"/>'+
    both('<ellipse cx="75" cy="90" rx="6" ry="3" fill="#f08a6a" opacity=".45"/>')+
    '<path d="'+look.front+'" fill="'+url('r')+'" '+line+'/>'+
    '<path d="M76 38Q92 29 108 32" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".45"/>'+
    // 頭冠
    '<path d="M66 52C76 44 90 42 94 42L100 28L106 42C112 42 126 44 135 53L133 60C122 52 110 51 106 52L100 60L94 52C88 51 78 52 68 60Z" fill="'+gold+'" '+line+'/>'+
    both('<path d="M68 54L50 36L58 62L68 68Z" fill="'+gold+'" '+line+'/>')+
    '<circle cx="100" cy="46" r="4.2" fill="'+look.gem+'" '+line+'/>'+
    '</svg>';
}
