// Cloudflare Pages Function: POST /api/contact
// Secrets (Pages > Settings > Variables and Secrets):
// RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, TURNSTILE_SECRET_KEY
const CATEGORIES=['クランについて','クラン加入について','コラボ・配信依頼','イベント・大会について','技術的なお問い合わせ','その他'];
const MAX={name:80,email:254,xAccount:100,discord:100,subject:150,message:5000};
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const str=v=>typeof v==='string'?v.trim():'';
const escapeHTML=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function onRequestPost({request,env}){
  if(!env.RESEND_API_KEY||!env.CONTACT_TO_EMAIL||!env.CONTACT_FROM_EMAIL||!env.TURNSTILE_SECRET_KEY)return json(503,{ok:false,error:'お問い合わせの送信先が未設定です。'});
  const contentType=request.headers.get('content-type')||'';if(!contentType.includes('application/json'))return json(415,{ok:false,error:'JSON形式で送信してください。'});
  if(Number(request.headers.get('content-length')||0)>12000)return json(413,{ok:false,error:'データが大きすぎます。'});
  let input;try{input=await request.json();}catch{return json(400,{ok:false,error:'入力形式が正しくありません。'});}
  if(!input||typeof input!=='object'||Array.isArray(input))return json(400,{ok:false,error:'入力形式が正しくありません。'});
  if(str(input.website))return json(400,{ok:false,error:'送信できませんでした。'});
  if(input.privacy!==true)return json(400,{ok:false,error:'プライバシーポリシーへの同意が必要です。'});
  for(const [key,max]of Object.entries(MAX)){if(typeof input[key]!=='string'&&input[key]!==undefined)return json(400,{ok:false,error:'入力値が正しくありません。'});const value=str(input[key]);if(value.length>max||(['name','email','subject','message'].includes(key)&&!value))return json(400,{ok:false,error:'必須項目または文字数に誤りがあります。'});}
  if(str(input.message).length<10||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(input.email))||str(input.email).includes('\n'))return json(400,{ok:false,error:'メールアドレスまたは内容を確認してください。'});
  if(!CATEGORIES.includes(input.category))return json(400,{ok:false,error:'お問い合わせカテゴリーが正しくありません。'});
  if(!str(input.turnstileToken))return json(400,{ok:false,error:'スパム対策の認証が必要です。'});
  let verify;try{const f=new FormData();f.append('secret',env.TURNSTILE_SECRET_KEY);f.append('response',str(input.turnstileToken));f.append('remoteip',request.headers.get('CF-Connecting-IP')||'');const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:f});verify=await r.json();}catch{return json(502,{ok:false,error:'スパム対策の確認に失敗しました。'});}
  if(!verify?.success)return json(403,{ok:false,error:'スパム対策の認証に失敗しました。再度お試しください。'});
  const fields=[['お名前・活動名','name'],['メールアドレス','email'],['Xアカウント','xAccount'],['Discordユーザー名','discord'],['カテゴリー','category'],['件名','subject'],['お問い合わせ内容','message']];
  const html=fields.map(([label,key])=>`<h3>${escapeHTML(label)}</h3><p style="white-space:pre-wrap">${escapeHTML(str(input[key]))||'（未入力）'}</p>`).join('');
  try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.CONTACT_FROM_EMAIL,to:[env.CONTACT_TO_EMAIL],subject:`[BRGお問い合わせ] ${str(input.subject)}`,html})});if(!r.ok){console.error('Mail provider error',r.status);return json(502,{ok:false,error:'メール送信サービスでエラーが発生しました。'});}return json(200,{ok:true});}catch{return json(502,{ok:false,error:'メール送信サービスに接続できませんでした。'});}
}
export function onRequestGet(){return json(405,{ok:false,error:'POSTメソッドのみ利用できます。'});}
