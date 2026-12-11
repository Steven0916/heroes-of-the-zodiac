'use strict';
const $=id=>document.getElementById(id);
const signs=['牡羊座','金牛座','雙子座','巨蟹座','獅子座','處女座','天秤座','天蠍座','射手座','摩羯座','水瓶座','雙魚座'];
const percent=(right,total)=>total?Math.round(100*right/total)+'%':'—';
const row=cells=>{
  const tr=document.createElement('tr');
  for(const text of cells){const td=document.createElement('td');td.textContent=text;tr.append(td);}
  return tr;
};

async function load(){
  const res=await fetch('/api/report/'+encodeURIComponent(location.hash.slice(1)));
  const data=await res.json().catch(()=>({}));
  if(!res.ok){$('message').textContent=data.error||'找不到這份報告。';$('report').hidden=true;return;}
  $('message').textContent=data.classTitle+' · 最後遊玩：'+new Date(data.updatedAt).toLocaleString('zh-TW',{hour12:false});
  $('name').textContent=data.nickname+' 的學習報告';
  $('completed').textContent=data.completed+' / 12';
  $('stars').textContent=data.stars;
  $('accuracy').textContent=percent(data.right,data.total);
  $('stats').replaceChildren(...signs.map((sign,i)=>{
    const s=data.stats[i]||{right:0,total:0};
    return row([sign,s.right+' / '+s.total,percent(s.right,s.total)]);
  }));
  $('records').replaceChildren(...data.records.map(r=>row([new Date(r.created_at).toLocaleString('zh-TW',{hour12:false}),r.completed+' / 12',r.stars])));
  $('report').hidden=false;
}
window.addEventListener('hashchange',load);
load().catch(()=>{$('message').textContent='連線失敗，請稍後再試。';});
