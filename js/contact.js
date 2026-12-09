'use strict';
document.addEventListener('DOMContentLoaded',async()=>{
const form=document.getElementById('contact-form');if(!form)return;
const {config,el,clear}=BRG;
const fields=document.getElementById('contact-fields'),confirm=document.getElementById('contact-confirm'),success=document.getElementById('contact-success'),warning=document.getElementById('contact-unconfigured'),globalError=document.getElementById('contact-global-error'),send=document.getElementById('contact-send');
let settings={enabled:false,endpoint:'/api/contact',turnstileSiteKey:''},submitting=false,token='',widgetId=null;
try{settings={...settings,...(await config()).contact};}catch{}warning.hidden=!!(settings.enabled&&settings.turnstileSiteKey);
const labels={name:'お名前・活動名',email:'メールアドレス',xAccount:'Xアカウント',discord:'Discordユーザー名',category:'お問い合わせカテゴリー',subject:'件名',message:'お問い合わせ内容'};
const sizes={name:80,email:254,xAccount:100,discord:100,subject:150,message:5000};
const values=()=>Object.fromEntries(new FormData(form).entries());
const showError=(name,msg)=>{const node=form.querySelector(`[data-error="${name}"]`);if(node)node.textContent=msg;const field=form.elements.namedItem(name);if(field)field.setAttribute('aria-invalid',msg?'true':'false');};
function validate(){let first=null;for(const [name,max]of Object.entries(sizes)){const val=String(form.elements.namedItem(name).value||'').trim();let error='';if(['name','email','subject','message'].includes(name)&&!val)error='入力してください。';else if(val.length>max)error=`${max}文字以内で入力してください。`;else if(name==='message'&&val.length<10)error='10文字以上で入力してください。';else if(name==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))error='正しいメールアドレスを入力してください。';showError(name,error);if(error&&!first)first=form.elements.namedItem(name);}
const cat=form.elements.namedItem('category');showError('category',cat.value?'':'カテゴリーを選択してください。');if(!cat.value&&!first)first=cat;const check=form.elements.namedItem('privacy');showError('privacy',check.checked?'':'同意が必要です。');if(!check.checked&&!first)first=check;
if(first){first.focus();return false;}return true;}
form.elements.namedItem('message').addEventListener('input',()=>{document.getElementById('message-count').textContent=`${form.elements.namedItem('message').value.length} / 5000文字`;});
form.addEventListener('input',e=>{if(e.target.name&&e.target.name in labels)showError(e.target.name,'');globalError.hidden=true;});
form.addEventListener('submit',e=>{e.preventDefault();if(submitting||!validate())return;const list=document.getElementById('confirm-list');clear(list);const v=values();for(const [key,label]of Object.entries(labels)){const val=String(v[key]||'').trim();if(!val)continue;list.append(el('dt','',label),el('dd','',val));}fields.hidden=true;confirm.hidden=false;confirm.scrollIntoView({behavior:'smooth',block:'start'});});
document.getElementById('contact-back').addEventListener('click',()=>{confirm.hidden=true;fields.hidden=false;fields.scrollIntoView({behavior:'smooth'});});
function errorMessage(msg){globalError.textContent=msg;globalError.hidden=false;globalError.scrollIntoView({behavior:'smooth',block:'center'});}
function loadTurnstile(){if(!settings.enabled||!settings.turnstileSiteKey)return;const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.defer=true;s.onload=()=>{if(!window.turnstile)return;widgetId=window.turnstile.render('#turnstile-container',{sitekey:settings.turnstileSiteKey,callback:t=>{token=t;},'expired-callback':()=>{token='';},'error-callback':()=>{token='';}});};s.onerror=()=>errorMessage('スパム対策の読み込みに失敗しました。時間をおいて再試行してください。');document.head.append(s);}
loadTurnstile();
send.addEventListener('click',async()=>{if(submitting)return;if(!settings.enabled||!settings.turnstileSiteKey){errorMessage('送信先が未設定のため、送信できません。サイト管理者による設定が必要です。');return;}if(!token){errorMessage('スパム防止認証を完了してください。入力画面へ戻って認証してください。');return;}const raw=values();if(String(raw.website||'').trim()){errorMessage('送信できませんでした。');return;}if(!validate()){confirm.hidden=true;fields.hidden=false;return;}
submitting=true;send.disabled=true;send.textContent='送信中...';globalError.hidden=true;
try{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);let response;try{response=await fetch(settings.endpoint||'/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...raw,privacy:form.elements.namedItem('privacy').checked,turnstileToken:token}),signal:controller.signal});}finally{clearTimeout(timeout);}const result=await response.json().catch(()=>({}));if(!response.ok||!result.ok)throw Error(result.error||`送信に失敗しました（HTTP ${response.status}）。`);form.hidden=true;success.hidden=false;success.scrollIntoView({behavior:'smooth'});}catch(err){errorMessage(err.name==='AbortError'?'通信がタイムアウトしました。送信状況をご確認のうえ再試行してください。':err.message||'送信に失敗しました。');}finally{submitting=false;send.disabled=false;send.textContent='送信する →';token='';if(window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId);}
});
document.getElementById('contact-again').addEventListener('click',()=>{form.reset();form.hidden=false;success.hidden=true;confirm.hidden=true;fields.hidden=false;globalError.hidden=true;document.getElementById('message-count').textContent='0 / 5000文字';});
});
