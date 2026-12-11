/* 老師後台：遊戲裡的一個分頁。包在函式裡，避免和遊戲的變數撞名。 */
(()=>{
const root=document.createElement('div');
root.className='teacher';
root.innerHTML=`
  <p class="cloud-message" data-id="message" role="status"></p>
  <form class="panel teacher-row" data-id="login" hidden>
    <label>老師密碼 <input data-id="password" type="password" required></label>
    <button type="submit" class="btn gold">登入</button>
  </form>
  <form class="panel" data-id="setup" hidden>
    <h2>第一次使用：建立老師密碼</h2>
    <p>之後用這組密碼登入。至少 8 個字，只能用英文、數字和符號。</p>
    <div class="teacher-row">
      <label>新密碼 <input data-id="newPassword" type="password" minlength="8" maxlength="64" autocomplete="new-password" required></label>
      <label>再輸入一次 <input data-id="confirmPassword" type="password" minlength="8" maxlength="64" autocomplete="new-password" required></label>
      <button type="submit" class="btn gold">建立密碼並登入</button>
    </div>
  </form>
  <div class="panel" data-id="panel" hidden>
    <form class="teacher-row" data-id="newClass">
      <input data-id="title" maxlength="30" placeholder="班級名稱，例如：五年甲班" aria-label="班級名稱" required>
      <button type="submit" class="btn gold">建立班級</button>
    </form>
    <div class="teacher-row">
      <label>班級 <select data-id="classes"></select></label>
      <button type="button" class="btn" data-id="refresh">重新整理</button>
      <button type="button" class="btn" data-id="export">匯出 CSV</button>
      <button type="button" class="btn quiet" data-id="logout">登出</button>
    </div>
    <div class="teacher-row">
      <p>班級代碼（給學生輸入）：<span class="teacher-code" data-id="code"></span></p>
      <button type="button" class="btn gold" data-id="project">投影 QR Code</button>
      <button type="button" class="btn" data-id="sky">全班星空</button>
    </div>
    <div class="teacher-scroll">
      <table>
        <thead><tr><th>暱稱</th><th>通過宮殿</th><th>星星</th><th>答對率</th><th>最後遊玩</th><th>報告</th><th></th></tr></thead>
        <tbody data-id="students"></tbody>
      </table>
    </div>
  </div>`;
const $=id=>root.querySelector('[data-id="'+id+'"]');
let password=sessionStorage.getItem('teacher')||'',classes=[],students=[];

async function api(path,method='GET',body){
  const res=await fetch('/api/teacher/'+path,{method,headers:{'content-type':'application/json',authorization:'Bearer '+encodeHeader(password)},body:body&&JSON.stringify(body)});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||'連線失敗。');
  return data;
}
// HTTP 標頭只能放英數符號
function encodeHeader(text){return /^[\x20-\x7e]*$/.test(text)?text:'';}

const percent=s=>s.answered_total?Math.round(100*s.answered_right/s.answered_total)+'%':'—';
const when=t=>new Date(t).toLocaleString('zh-TW',{hour12:false});

async function run(task){
  $('message').textContent='';
  try{await task();}catch(e){$('message').textContent=e.message;}
}

async function loadClasses(selected){
  classes=(await api('classes')).classes;
  $('login').hidden=true;$('setup').hidden=true;$('panel').hidden=false;
  $('classes').replaceChildren(...classes.map(c=>new Option(c.title+'（'+c.students+' 人）',c.code)));
  if(selected)$('classes').value=selected;
  await loadStudents();
}

async function loadStudents(){
  const code=$('classes').value;
  $('code').textContent=code||'請先建立班級';
  $('project').disabled=!code;
  $('sky').disabled=!code;
  students=code?(await api('classes/'+code+'/students')).students:[];
  $('students').replaceChildren(...students.map(s=>{
    const tr=document.createElement('tr');
    for(const text of [s.nickname,s.completed+' / 12',s.stars,percent(s),when(s.updated_at)]){
      const td=document.createElement('td');td.textContent=text;tr.append(td);
    }
    const link=Object.assign(document.createElement('a'),{href:'/report#'+s.share_id,target:'_blank',textContent:'查看'});
    const remove=Object.assign(document.createElement('button'),{type:'button',className:'btn quiet',textContent:'刪除'});
    remove.onclick=()=>{
      if(confirm('確定刪除「'+s.nickname+'」的所有紀錄？刪除後無法復原。'))
        run(async()=>{await api('students/'+s.id,'DELETE');await loadClasses(code);});
    };
    for(const node of [link,remove]){const td=document.createElement('td');td.append(node);tr.append(td);}
    return tr;
  }));
}

const projector=document.createElement('dialog');
projector.id='projector';
projector.setAttribute('aria-labelledby','projectorTitle');
document.body.append(projector);
function project(){
  const room=classes.find(c=>c.code===$('classes').value);
  if(!room)return;
  const qr=qrcode(0,'M');
  qr.addData(location.origin+'/?class='+room.code);
  qr.make();
  projector.innerHTML='<h2 id="projectorTitle"></h2><p>用平板或手機掃描，就能加入班級</p>'+
    '<div class="projector-qr" role="img" aria-label="加入班級的 QR Code">'+qr.createSvgTag({cellSize:8,margin:32,scalable:true})+'</div>'+
    '<p>或打開 <b></b><br>點「加入班級」，輸入代碼</p><p class="projector-code"></p>'+
    '<form method="dialog"><button type="submit" class="btn">關閉</button></form>';
  projector.querySelector('h2').textContent=room.title;
  projector.querySelector('b').textContent=location.host;
  projector.querySelector('.projector-code').textContent=room.code;
  projector.showModal();
}

function exportCsv(){
  const room=classes.find(c=>c.code===$('classes').value);
  if(!room)return;
  const rows=[['暱稱','通過宮殿','星星','答對題數','作答題數','答對率','最後遊玩'],
    ...students.map(s=>[s.nickname,s.completed,s.stars,s.answered_right,s.answered_total,percent(s),when(s.updated_at)])];
  // 開頭是 = + - @ 的文字加上單引號，避免 Excel 當成公式
  const cell=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const blob=new Blob(['﻿'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(blob),download:room.title+'-學習紀錄.csv'});
  a.click();
  URL.revokeObjectURL(a.href);
}

$('login').onsubmit=e=>{
  e.preventDefault();
  password=$('password').value;
  run(async()=>{await loadClasses();sessionStorage.setItem('teacher',password);});
};
$('setup').onsubmit=e=>{
  e.preventDefault();
  const value=$('newPassword').value;
  run(async()=>{
    if(value!==$('confirmPassword').value)throw new Error('兩次輸入的密碼不一樣。');
    try{await api('setup','POST',{password:value});}
    catch(err){await showEntry();throw err;}
    password=value;sessionStorage.setItem('teacher',password);
    $('newPassword').value='';$('confirmPassword').value='';
    await loadClasses();
  });
};
// 還沒建立過密碼就顯示建立表單，否則顯示登入
async function showEntry(){
  const {ready}=await api('status');
  $('setup').hidden=ready;$('login').hidden=!ready;
}
$('newClass').onsubmit=e=>{
  e.preventDefault();
  run(async()=>{
    const {code}=await api('classes','POST',{title:$('title').value});
    $('title').value='';
    await loadClasses(code);
  });
};
$('classes').onchange=()=>run(loadStudents);
$('refresh').onclick=()=>run(()=>loadClasses($('classes').value));
$('export').onclick=exportCsv;
$('project').onclick=project;
$('sky').onclick=()=>openClassSky($('classes').value);
$('logout').onclick=()=>{
  sessionStorage.removeItem('teacher');
  password='';classes=[];students=[];
  projector.replaceChildren();
  $('password').value='';$('students').replaceChildren();
  $('panel').hidden=true;$('login').hidden=false;
};

document.addEventListener('zodiac:rendered',()=>{
  const slot=document.querySelector('#teacherRoot');
  if(!slot)return;
  slot.append(root);
  if(password)run(async()=>{
    try{await loadClasses($('classes').value);}
    catch(err){await showEntry();throw err;}
  });
  else run(showEntry);
});
// 舊網址 /teacher 會導到 /#teacher
const openFromHash=()=>{if(location.hash==='#teacher')navigate('teacher');};
window.addEventListener('hashchange',openFromHash);
openFromHash();
})();
