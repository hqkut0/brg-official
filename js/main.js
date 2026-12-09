'use strict';
// JSON is the current data source; a future API can replace fetchJSON without changing views.
window.BRG = (() => {
  const cache = new Map();
  async function fetchJSON(path) {
    if (!cache.has(path)) cache.set(path, fetch(path, {cache:'no-cache'}).then(async r => {if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);return r.json();}).catch(err => {cache.delete(path);throw err;}));
    return cache.get(path);
  }
  const text = (value) => String(value ?? '');
  const el = (tag, cls, content) => {const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=text(content);return node;};
  const clear = node => node.replaceChildren();
  const date = s => new Date(`${s}T00:00:00`);
  const fmtDate = s => {const d=date(s);return Number.isNaN(d.getTime())?s:new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'long',day:'numeric'}).format(d);};
  const today = () => {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  const safeURL = raw => {try {const u=new URL(String(raw),location.href);return (u.protocol==='https:'||u.protocol==='http:')?u.href:null;}catch{return null;}};
  // Images must be same-origin assets or HTTPS URLs; never insert raw HTML from JSON.
  const safeImage = raw => {if(typeof raw!=='string'||!raw.trim())return null;try{const u=new URL(raw,location.href);return (u.protocol==='https:'||u.origin===location.origin&&u.protocol===location.protocol)?u.href:null;}catch{return null;}};
  function notice(target,msg,cls='empty-state'){clear(target);target.append(el('p',cls,msg));}
  function externalAnchor(url,label,cls='social-link'){const safe=safeURL(url);if(!safe)return null;const a=el('a',cls,label);a.href=safe;a.target='_blank';a.rel='noopener noreferrer';return a;}
  function socialNodes(social){const wrap=el('div','social-links');for(const [key,value] of Object.entries(social||{})){const names={x:'X',youtube:'YouTube',twitch:'Twitch',discord:'Discord',website:'Web'};const link=externalAnchor(value,names[key]||key);if(link)wrap.append(link);}return wrap;}
  function toast(message){const node=document.getElementById('global-toast');if(!node)return;node.textContent=message;node.hidden=false;setTimeout(()=>node.hidden=true,4500);}
  function setupTheme(){const btn=document.getElementById('theme-toggle');const current=(()=>{try{return localStorage.getItem('brg-theme');}catch{return null;}})()||'light';function apply(t){document.documentElement.dataset.theme=t;btn.textContent=t==='dark'?'☀':'☾';btn.setAttribute('aria-label',t==='dark'?'ライトモードに切り替え':'ダークモードに切り替え');}apply(current);btn.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';apply(next);try{localStorage.setItem('brg-theme',next);}catch{}});}
  function setupMenu(){const btn=document.getElementById('menu-toggle'),nav=document.getElementById('site-nav');btn.addEventListener('click',()=>{const opened=nav.classList.toggle('open');btn.setAttribute('aria-expanded',String(opened));btn.setAttribute('aria-label',opened?'メニューを閉じる':'メニューを開く');});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus();}});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');btn.setAttribute('aria-expanded','false');}));}
  function reveal(){if(!('IntersectionObserver'in window)){document.querySelectorAll('.reveal').forEach(e=>e.classList.add('visible'));return;}const ob=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');ob.unobserve(entry.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(e=>ob.observe(e));}
  async function config(){const c=await fetchJSON('data/config.json');document.getElementById('header-logo').src=safeImage(c.logo)||'assets/images/brg-mark.svg';document.getElementById('footer-logo').src=safeImage(c.logo)||'assets/images/brg-mark.svg';document.querySelectorAll('.brand-word').forEach(n=>{const parts=text(c.name||'Bond Ringage').split(/\s+/);n.firstChild.textContent=parts.slice(0,-1).join(' ')+' ';n.querySelector('strong').textContent=parts.at(-1)||'BRG';});const hero=document.getElementById('hero');if(hero&&safeImage(c.heroImage))hero.style.backgroundImage=`linear-gradient(90deg,var(--bg),transparent),url("${safeImage(c.heroImage)}")`;const h=document.getElementById('hero-tagline'),p=document.getElementById('hero-description'),about=document.getElementById('about-text');if(h)h.textContent=text(c.tagline);if(p)p.textContent=text(c.description);if(about)about.textContent=text(c.about);const social=document.getElementById('footer-social');social.replaceChildren();const links=socialNodes(c.social);if(links.childElementCount)social.append(links);else social.append(el('span','muted','公式SNSは準備中です'));return c;}
  document.addEventListener('DOMContentLoaded',()=>{setupMenu();setupTheme();reveal();document.getElementById('copyright-year').textContent=new Date().getFullYear();document.getElementById('back-to-top').addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));config().catch(()=>toast('サイト基本情報を読み込めませんでした。サーバーから開いてください。'));});
  return {fetchJSON,text,el,clear,date,fmtDate,today,safeURL,safeImage,notice,externalAnchor,socialNodes,config,toast};
})();
