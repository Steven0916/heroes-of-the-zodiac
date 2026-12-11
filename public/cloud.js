/* 雲端紀錄：加入班級後，每次遊戲存檔都同步到 Cloudflare。沒加入班級時遊戲照常可玩。 */
(()=>{
  const ACCOUNT='heroes-of-the-zodiac-cloud';
  let account=null,timer=null,status='';
  try{account=JSON.parse(localStorage.getItem(ACCOUNT));}catch{}
  const remember=()=>{
    try{
      if(account)localStorage.setItem(ACCOUNT,JSON.stringify(account));
      else localStorage.removeItem(ACCOUNT);
    }catch{}
  };

  async function api(path,method='GET',body){
    const headers={'content-type':'application/json'};
    if(account)headers.authorization='Bearer '+account.token;
    const res=await fetch(path,{method,headers,body:body&&JSON.stringify(body),keepalive:method==='PUT'});
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw Object.assign(new Error(data.error||'連線失敗，請稍後再試。'),{status:res.status});
    return data;
  }

  const bar=document.querySelector('.settings-bar');
  const entry=document.createElement('button');
  entry.type='button';entry.className='utility';entry.id='cloudSetting';
  bar.prepend(entry);
  const dialog=document.createElement('dialog');
  dialog.id='cloudDialog';
  dialog.setAttribute('aria-labelledby','cloudTitle');
  document.body.append(dialog);

  function label(){
    entry.textContent=account?'☁ '+account.nickname:'☁ 加入班級';
  }

  async function push(){
    clearTimeout(timer);timer=null;
    if(!account)return;
    try{
      const {rev}=await api('/api/progress','PUT',{state});
      account.rev=rev;account.dirty=false;status='已儲存到雲端';
    }catch(e){
      status='尚未同步：'+e.message;
      if(e.status===401){account=null;label();notice('雲端帳號已失效，請重新加入班級。');}
    }
    remember();
  }

  document.addEventListener('zodiac:saved',()=>{
    if(!account)return;
    account.dirty=true;remember();
    clearTimeout(timer);timer=setTimeout(push,1500);
  });
  window.addEventListener('pagehide',()=>{if(timer)push();});
  window.addEventListener('online',()=>{if(account?.dirty)push();});

  // 用雲端進度覆蓋這台裝置，再重新整理讓遊戲讀取
  function restore(cloudState){
    localStorage.setItem(SAVE,JSON.stringify(cloudState));
    location.reload();
  }

  async function startup(){
    if(!account)return;
    if(account.dirty){await push();return;}
    try{
      const cloud=await api('/api/progress');
      if(cloud.state&&cloud.rev>account.rev){
        account.rev=cloud.rev;remember();restore(cloud.state);
      }
    }catch{}
  }

  const el=(tag,text,props={})=>Object.assign(document.createElement(tag),{textContent:text,...props});
  function field(text,props){
    const wrap=el('label',text),input=el('input','',{required:true,autocomplete:'off',...props});
    wrap.append(input);
    return [wrap,input];
  }

  function joinForm(classCode=''){
    const form=el('form','');
    const [codeRow,code]=field('班級代碼',{maxLength:6,value:classCode});
    const [nameRow,nick]=field('暱稱或座號',{maxLength:22,value:state.name});
    const [pinRow,pin]=field('自訂 4 個數字的密碼',{maxLength:4,inputMode:'numeric',pattern:'\\d{4}',type:'password'});
    const message=el('p','',{className:'cloud-message'});
    message.setAttribute('role','alert');
    const submit=el('button','加入',{type:'submit',className:'btn gold'});
    const cancel=el('button','先不要',{type:'button',className:'btn quiet'});
    cancel.onclick=()=>dialog.close();
    const actions=el('div','',{className:'actions'});
    actions.append(submit,cancel);
    form.append(el('h2','加入班級',{id:'cloudTitle'}),el('p','進度會記錄下來，老師看得到。換一台電腦時，輸入同樣的資料就能接著玩。請不要使用真實姓名。'),codeRow,nameRow,pinRow,message,actions);
    form.onsubmit=async e=>{
      e.preventDefault();
      submit.disabled=true;message.textContent='連線中…';
      try{
        const data=await api('/api/join','POST',{classCode:code.value,nickname:nick.value,pin:pin.value});
        account={token:data.token,shareId:data.shareId,nickname:data.nickname,classTitle:data.classTitle,rev:data.rev,dirty:false};
        remember();
        if(data.state){restore(data.state);return;}
        if(!state.name.trim())state.name=data.nickname;
        save();await push();label();accountView();
      }catch(err){
        message.textContent=err.message;submit.disabled=false;
      }
    };
    dialog.replaceChildren(form);
  }

  function accountView(){
    const link=location.origin+'/report#'+account.shareId;
    const copy=el('button','複製分享連結',{type:'button',className:'btn gold'});
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(link);copy.textContent='已複製';}
      catch{copy.textContent='請長按下方連結複製';}
    };
    const leave=el('button','登出（換人玩）',{type:'button',className:'btn quiet'});
    leave.onclick=async()=>{
      leave.disabled=true;
      await push();
      if(account?.dirty){
        accountView();
        dialog.append(el('p','還沒存到雲端，請確認網路後再登出。',{className:'cloud-message'}));
        return;
      }
      account=null;remember();
      localStorage.removeItem(SAVE);
      location.reload();
    };
    const close=el('button','關閉',{type:'button',className:'btn quiet'});
    close.onclick=()=>dialog.close();
    const actions=el('div','',{className:'actions'});
    actions.append(copy,leave,close);
    dialog.replaceChildren(
      el('h2',account.nickname,{id:'cloudTitle'}),
      el('p',account.classTitle+(status?' · '+status:'')),
      el('p','把這個連結傳給家人或老師，就能看到你的學習報告：'),
      el('a',link,{href:link,target:'_blank',rel:'noopener',className:'cloud-link'}),
      actions
    );
  }

  entry.onclick=()=>{
    if(account)accountView();else joinForm();
    dialog.showModal();
  };
  label();
  startup();

  // 掃 QR Code 進來的網址是 /?class=代碼
  const url=new URL(location.href);
  const scanned=(url.searchParams.get('class')||'').toUpperCase();
  if(scanned){
    url.searchParams.delete('class');
    history.replaceState(null,'',url);
    if(/^[A-Z0-9]{6}$/.test(scanned)){
      // 這台裝置已經有人登入時，先顯示是誰，避免記到別人名下
      if(account)accountView();else joinForm(scanned);
      dialog.showModal();
    }
  }
})();
