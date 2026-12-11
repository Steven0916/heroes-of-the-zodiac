'use strict';
const $=id=>document.getElementById(id);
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
  $('login').hidden=true;$('panel').hidden=false;
  $('classes').replaceChildren(...classes.map(c=>new Option(c.title+'（'+c.students+' 人）',c.code)));
  if(selected)$('classes').value=selected;
  await loadStudents();
}

async function loadStudents(){
  const code=$('classes').value;
  $('code').textContent=code||'請先建立班級';
  students=code?(await api('classes/'+code+'/students')).students:[];
  $('students').replaceChildren(...students.map(s=>{
    const tr=document.createElement('tr');
    for(const text of [s.nickname,s.completed+' / 12',s.stars,percent(s),when(s.updated_at)]){
      const td=document.createElement('td');td.textContent=text;tr.append(td);
    }
    const link=Object.assign(document.createElement('a'),{href:'/report#'+s.share_id,target:'_blank',textContent:'查看'});
    const remove=Object.assign(document.createElement('button'),{type:'button',className:'plain',textContent:'刪除'});
    remove.onclick=()=>{
      if(confirm('確定刪除「'+s.nickname+'」的所有紀錄？刪除後無法復原。'))
        run(async()=>{await api('students/'+s.id,'DELETE');await loadClasses(code);});
    };
    for(const node of [link,remove]){const td=document.createElement('td');td.append(node);tr.append(td);}
    return tr;
  }));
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
$('logout').onclick=()=>{sessionStorage.removeItem('teacher');location.reload();};
if(password)run(()=>loadClasses());
