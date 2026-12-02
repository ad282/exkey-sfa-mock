/* 通信とデータ。業務データはブラウザに保存しない（画面を閉じると消える） */
let READY=false,ME=null,SET={},USERS=[],SFU={},TODAY='',TOKEN=null,STAMP={};
const DB={acc:new Map(),con:new Map(),deal:new Map(),mon:new Map(),act:new Map(),mtg:new Map(),cal:new Map(),todo:new Map(),ask:new Map(),rep:new Map(),flow:new Map(),lead:new Map()};
const IX={};
let PHASES=[{name:'商談見極め',pct:10,kind:'進行中'},{name:'課題ニーズのヒアリング',pct:30,kind:'進行中'},{name:'提案のメリット・価値に共感',pct:50,kind:'進行中'},{name:'意思決定者に価値を認識',pct:70,kind:'進行中'},{name:'最終交渉',pct:90,kind:'進行中'},{name:'申込書受け入れ',pct:100,kind:'受注'},{name:'失注',pct:0,kind:'失注'}];
const WON=5,LOST=6;
async function api(body){let r;try{r=await fetch(window.SFA_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),credentials:'omit',redirect:'follow'})}catch(e){throw new Error('通信できませんでした。接続を確認してください')}
 let j;try{j=await r.json()}catch(e){throw new Error('サーバーの応答を読めませんでした')}if(!j.ok){const e=new Error(j.error||'失敗しました');if(j.auth){e.auth=1}throw e}return j}
async function call(name,...args){try{return (await api({action:'call',token:TOKEN,name,args})).data}catch(e){if(e.auth)signOut(true);throw e}}
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
/* パスワードはこの端末で変換し、元の文字はサーバーへ送らない */
async function derive(id,pw){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pw.normalize('NFKC')),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('exkey-sfa|v2'),iterations:310000},k,256))}
async function unz(b64){const b=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
const REC=r=>r;
function put(col,r){if(r._del)DB[col].delete(r.id);else DB[col].set(r.id,r)}
async function loadCol(col,delta){const j=await call('load',col,delta?STAMP[col]:null);(await unz(j.z)).forEach(r=>put(col,r));STAMP[col]=j.at}
const grp=(m,k)=>{const o=new Map();for(const r of m.values()){const v=r[k];if(!v)continue;const a=o.get(v);a?a.push(r):o.set(v,[r])}return o};
function index(){IX.dealAcc=grp(DB.deal,'acc');IX.conAcc=grp(DB.con,'acc');IX.monDeal=grp(DB.mon,'deal');IX.actDeal=grp(DB.act,'deal');IX.actAcc=grp(DB.act,'acc');IX.mtgDeal=grp(DB.mtg,'deal');IX.mtgEv=grp(DB.mtg,'ev');
 IX.last=new Map();for(const a of DB.act.values())if(a.d&&a.d<=TODAY)for(const k of [a.deal,a.acc])if(k&&(IX.last.get(k)||'')<a.d)IX.last.set(k,a.d);
 for(const m of DB.mtg.values())for(const k of [m.deal,m.acc])if(k&&(IX.last.get(k)||'')<m.d)IX.last.set(k,m.d)}
const acc=id=>DB.acc.get(id),aname=id=>acc(id)?.v.name||'（取引先なし）',dealById=id=>DB.deal.get(id);
const uname=id=>SFU[id]||USERS.find(u=>u.id===id)?.name||'';
const ofAcc=(ix,id)=>(IX[ix]?.get(id))||[];
/* 変更を送る。失敗したら元に戻す */
async function save(col,id,patch,src){const cur=DB[col].get(id),before={};if(cur)for(const k in patch)before[k]=cur[k]===undefined?null:(k==='v'?pickV(cur.v,patch.v):cur[k]);
 const r=await call('save',col,id,patch,{src:src||'',base:cur?._u||'',before:cur?before:null});put(col,r);index();return r}
const pickV=(v,p)=>{const o={};for(const k in p)if(v[k]!==undefined)o[k]=v[k];return o};
const uid=p=>p+crypto.randomUUID().replace(/-/g,'').slice(0,20);
const jst=()=>new Date(Date.now()+9*36e5).toISOString();
const addDays=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const addMonths=(d,n)=>{const [y,m,da]=d.split('-').map(Number),t=new Date(Date.UTC(y,m-1+n,1)),l=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();return `${t.getUTCFullYear()}-${String(t.getUTCMonth()+1).padStart(2,'0')}-${String(Math.min(da,l)).padStart(2,'0')}`};
const monthsOf=(s,e)=>{const[a,b]=s.split('-').map(Number),[c,d]=e.split('-').map(Number);return (c-a)*12+d-b+1};
const daysOf=(s,e)=>Math.round((new Date(e+'T00:00:00Z')-new Date(s+'T00:00:00Z'))/864e5)+1;
/* 月次売上の計算（Salesforceの式） */
function calcMonthly(v){if(!v.method||!v.start||!v.end||!v.ys||v.end<v.start)return [];const n=monthsOf(v.start,v.end),dd=daysOf(v.start,v.end),day=Math.round(v.ys/dd),dg=Math.round((v.yg||0)/dd),o=[];
 for(let i=0;i<(v.method==='一括'?1:n);i++){const m=addMonths(v.start.slice(0,8)+'01',i),last=addDays(addMonths(m,1),-1),s=i?m:v.start,e=v.end<last?v.end:last,k=daysOf(s,e);o.push({month:m.slice(0,7),s,e,sales:v.method==='一括'?v.ys:v.method==='月割'?Math.round(v.ys/n):day*k,gp:v.method==='一括'?(v.yg||0):v.method==='月割'?Math.round((v.yg||0)/n):dg*k})}return o}
/* ログイン画面 */
let gateMode='login',gateId='';
function gate(msg){document.body.classList.add('out');const g=document.getElementById('gate');
 g.innerHTML=`<section class="panel login"><a class="logo">ExKey<b>SFA</b></a>`+(gateMode==='login'?`<p>IDとパスワードを入力してください</p><form id="gf"><label for="gi">ログインID または 会社のメールアドレス</label><input type="text" id="gi" autocomplete="username" autocapitalize="none" spellcheck="false" required><label for="gp">パスワード</label><input type="password" id="gp" autocomplete="current-password" required><label style="display:flex;gap:8px;align-items:center;margin-top:16px"><input type="checkbox" id="gk"> このパソコンで7日間ログインしたままにする</label><button class="btn p">ログイン</button></form><div class="err" role="alert"></div><button class="lnk" id="gl">はじめて使う・パスワードを忘れた</button>`:gateMode==='code'?`<p>登録されている会社のメールに確認コードを送ります</p><form id="gf"><label for="gi">ログインID または 会社のメールアドレス</label><input type="text" id="gi" autocomplete="username" autocapitalize="none" required><button class="btn p">確認コードを送る</button></form><div class="err" role="alert"></div><button class="lnk" id="gl">ログインに戻る</button>`:`<p>メールに届いた6桁のコードと、新しいパスワードを入力してください</p><form id="gf"><label for="gc">確認コード</label><input type="text" id="gc" inputmode="numeric" autocomplete="one-time-code" required><label for="gp">新しいパスワード（12文字以上）</label><input type="password" id="gp" autocomplete="new-password" minlength="12" required><label for="gq">もう一度</label><input type="password" id="gq" autocomplete="new-password" required><button class="btn p">設定してログイン</button></form><div class="err" role="alert"></div><button class="lnk" id="gl">コードを送り直す</button>`)+`</section>`;
 const err=t=>g.querySelector('.err').textContent=t||'';err(msg);const v=i=>document.getElementById(i)?.value||'';
 g.querySelector('#gl').onclick=()=>{gateMode=gateMode==='code'?'login':'code';gate()};
 g.querySelector('#gf').onsubmit=async e=>{e.preventDefault();const b=g.querySelector('.btn');b.disabled=true;err('');try{
  if(gateMode==='login'){const id=v('gi'),keep=document.getElementById('gk').checked,j=await api({action:'login',id,dk:await derive(id,v('gp'))});await enter(j.token,keep)}
  else if(gateMode==='code'){gateId=v('gi');await api({action:'code',id:gateId});gateMode='set';gate('登録があれば、ad@exkey.jp から確認コードを送りました。数分待っても届かないときは、迷惑メールもご確認ください')}
  else{const p=v('gp');if(p.length<12)throw new Error('パスワードは12文字以上にしてください');if(p!==v('gq'))throw new Error('2つのパスワードが一致しません');const j=await api({action:'setpw',id:gateId,code:v('gc'),dk:await derive(gateId,p)});gateMode='login';await enter(j.token,false)}
 }catch(x){err(x.message);b.disabled=false}};
 (g.querySelector('input')||{focus(){}}).focus()}
const KEY='exkey-sfa-token';
async function enter(t,keep){TOKEN=t;try{sessionStorage.setItem(KEY,t);keep?localStorage.setItem(KEY,t):localStorage.removeItem(KEY)}catch(e){}await start()}
async function start(){const g=document.getElementById('gate');document.body.classList.add('out');g.innerHTML='<section class="panel login"><a class="logo">ExKey<b>SFA</b></a><p id="lt">データを読み込んでいます</p><div class="prog"><b></b></div></section>';
 TODAY=jst().slice(0,10);const b=await call('boot');ME=b.me;SET=b.set||{};USERS=b.users;SFU={};(SET.sfusers||[]).forEach(u=>SFU[u.id]=u.name);if(SET.phases?.list)PHASES=SET.phases.list;applyFields();
 READY=false;const L=['acc','con','deal','mon','mtg','cal','todo','ask','rep','flow'];let n=0;await Promise.all(L.map(c=>loadCol(c).then(()=>{n++;const x=g.querySelector('.prog b');if(x)x.style.width=n/L.length*100+'%'})));
 index();document.body.classList.remove('out');g.innerHTML='';document.querySelector('.me').innerHTML=av(ME.sf||ME.id);stamp();route();
 loadCol('act').then(()=>{if(!ME)return;READY=true;index();const f=document.activeElement;if(!document.getElementById('layer').innerHTML&&!(f&&/INPUT|TEXTAREA|SELECT/.test(f.tagName)))redraw();else nav()},e=>{if(ME)toast('活動記録を読み込めませんでした。右上の更新を押してください')})}
const stamp=()=>{document.getElementById('sync').textContent=`${ME.name}　${now()} 時点`};
async function refresh(){await Promise.all([call('boot').then(b=>{SET=b.set||{};USERS=b.users;if(SET.phases?.list)PHASES=SET.phases.list;applyFields()}),...['acc','con','deal','mon','act','mtg','cal','todo','ask','rep','flow'].map(c=>loadCol(c,true))]);READY=true;index();stamp()}
function signOut(expired){const t=TOKEN;TOKEN=null;ME=null;for(const k in DB)DB[k].clear();try{sessionStorage.removeItem(KEY);localStorage.removeItem(KEY)}catch(e){}if(t&&!expired)api({action:'logout',token:t}).catch(()=>{});gateMode='login';document.getElementById('layer').innerHTML='';document.getElementById('main').innerHTML='';gate(expired?'ログインの有効期限が切れました。もう一度ログインしてください':'')}
