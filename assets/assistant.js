/* 右下のアシスタント（音声・文字）。決まった言い方を読み取って動く */
const A={open:false,state:'idle',msgs:[],voice:false,live:'',rec:null,speak:true};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#assistant').innerHTML=`<button id="orb" aria-label="アシスタントに話しかける"><canvas width="208" height="208"></canvas><span class="mic">${ic('mic')}</span></button><div id="bubble" hidden></div><div id="talkBox"></div>`;
const row=L=>`<table>${L.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`,lnk=(h,l)=>`<button class="btn s" data-act="asGo" data-h="${h}">${l}</button>`;
function pickAcc(t){const n=norm(t);let best=null,bl=1;for(const a of DB.acc.values()){const s=norm(a.v.name);if(s.length>bl&&n.includes(s)){best=a;bl=s.length}}if(best)return [best];
 const w=(n.match(/[一-龥ぁ-んァ-ヶーa-z0-9]{2,}/g)||[]).map(x=>x.replace(/(に|の|は|を|へ)?(電話した|訪問した|商談|状況|確度|どう|メール|開いて|見せて|教えて|引継ぎ書?|取引先|について).*$/,'')).filter(x=>x.length>1);if(!w.length)return [];const q=w[0],r=[];for(const a of DB.acc.values())if(norm(a.v.name).includes(q)){r.push(a);if(r.length>5)break}return r}
const mainDeal=a=>ofAcc('dealAcc',a.id).filter(d=>d.phase<WON).sort((x,y)=>y.phase-x.phase||((x._u||'')<(y._u||'')?1:-1))[0]||ofAcc('dealAcc',a.id)[0];
function brain(t){const has=r=>r.test(t),M=TODAY.slice(0,7),u=members().find(x=>t.includes(x.name.split(/[ 　]/)[0]));
 if(has(/覚えて|リマインド|ToDo|todo|メモして/)){const dd=/明後日/.test(t)?addDays(TODAY,2):/明日/.test(t)?addDays(TODAY,1):(m=>m?`${TODAY.slice(0,4)}-${pad(+m[1])}-${pad(+m[2])}`:TODAY)(/(\d{1,2})月(\d{1,2})日/.exec(t)),tm=/(\d{1,2})時(半)?/.exec(t),s=t.replace(/^(明日|明後日|今日)?の?(\d{1,2}時半?)?(に|から)?/,'').replace(/(の|こと)?(を|って|と)?(覚えて(おいて)?|リマインドして?|ToDoに(入れて|追加して)?|メモして).*$/i,'').replace(/^(明日|明後日|今日)(の|、)?/,'').trim()||t;return {s:`ToDoに入れますか。「${s}」${jd(dd)}${tm?' '+pad(+tm[1])+':'+(tm[2]?'30':'00'):''}`,b:`<button class="btn s lime" data-act="asTodo" data-s="${esc(s)}" data-d="${dd}" data-tm="${tm?pad(+tm[1])+':'+(tm[2]?'30':'00'):''}">入れる</button>`}}
 if(has(/日程調整|日程を調整|空き時間|空いて/)){const x=pickAcc(t)[0];sx.tab='cal';if(x)sx.acc=x.id;return {s:'空いている時間を出しました。',go:'#/secretary'}}
 if(has(/日報/)){sx.tab='rep';return {s:'今日の記録から日報を作りました。',go:'#/secretary'}}
 if(has(/予定|今日は何|スケジュール/)){const L=myEv(has(/明日/)?addDays(TODAY,1):TODAY);return {s:`予定は${L.length}件です。`,h:row(L.slice(0,8).map(e=>[esc(e.tm||''),esc(e.title)])),b:lnk('#/secretary','AI秘書')}}
 if(has(/承認/)){const n=apCount();return {s:`承認待ちは${n}件です。`,go:'#/approvals'}}if(has(/年賀|あいさつ|挨拶/)){care.k='nenga';gr.ev='nenga';const n=nengaList(isMine()).filter(x=>x.on&&!x.done).length;return {s:`年賀状は${n}社を選び、文面まで用意しています。`,go:'#/care/nenga'}}if(has(/フォロー|ご無沙汰|様子うかがい/)){const L=CARE.filter(r=>r.k!=='nenga').map(r=>[r.n,careItems(r,isMine()).length]).filter(x=>x[1]);return {s:`顧客フォローの候補は合計${L.reduce((t,x)=>t+x[1],0)}件です。`,h:row(L.map(x=>[esc(x[0]),x[1]+'件']))+lnk('#/care','開く')}}if(has(/後追い|あとおい|タスク/)){const L=tasksFor(u?u.sf:ME.sf);return {s:`${u?u.name+'さんの':''}後追いは${L.length}件です。`,h:row(L.slice(0,6).map(x=>[esc(short(aname(x.d.acc))),esc(x.trig)])),b:lnk('#/tasks','開く')}}
 if(has(/更新|終了|終わる/)){const L=[...DB.deal.values()].filter(d=>d.phase===WON&&!d.v.kaiyaku&&d.v.end>=TODAY&&d.v.end<=addDays(TODAY,60)&&(!u||d.owner===u.sf)).sort((x,y)=>x.v.end<y.v.end?-1:1).map(d=>({d}));return {s:`更新が近い契約は${L.length}件です。`,h:row(L.slice(0,8).map(x=>[esc(short(aname(x.d.acc)))+' '+esc(x.d.v.name),md(x.d.v.end)])),b:lnk('#/reports','レポート')}}
 if(has(/売上|粗利|達成|着地/)){const m=mStat(u?.sf||''),g=goalM(M,u?.sf||''),r=monRows(M,M,u?.sf);return {s:`${u?u.name+'さんの':''}今月の受注は売上${yen(m.s)}、粗利${yen(m.g)}です（ショット商材を除く）。${g?`目標に対して${Math.round(m.s/g*100)}%です。`:''}月次売上の合計は${yen(sum(r,'sales'))}です。`,b:lnk('#/team','チーム・目標')+lnk('#/sales','月次売上')}}
 if(has(/危な|失注しそう|下が/)){const L=openDeals(u?.sf).filter(d=>d.phase>0&&autoPct(d)<PHASES[d.phase].pct&&lastOf(d)>=addDays(TODAY,-180)).sort((a,b)=>(b.v.ms||0)-(a.v.ms||0)).slice(0,6);return {s:L.length?'確度が下がっている商談です。':'該当する商談はありません。',h:row(L.map(d=>[`<a class="link" href="#/deals/${d.id}">${esc(short(aname(d.acc)))}</a>`,esc(facs(d).find(f=>f[1]<0)?.[0]||'')]))}}
 if(has(/入力漏れ|未入力/)){const L=openDeals(u?u.sf:isMine()).filter(d=>missing(d).length&&lastOf(d)>=addDays(TODAY,-365));return {s:`入力漏れがある商談は${L.length}件です。`,b:lnk('#/quality','開く')}}
 const n0=NAV.flatMap(x=>x[1]).find(x=>t.includes(x[2].split('・')[0])&&has(/開|見せ|画面/));if(n0)return {s:`${n0[2]}を開きました。`,go:'#/'+n0[0]};
 const as=pickAcc(t);if(as.length>1)return {s:'どの会社ですか。',h:row(as.map(a=>[`<a class="link" href="#/accounts/${a.id}">${esc(a.v.name)}</a>`]))};const a=as[0],d=a&&mainDeal(a);
 if(a&&d&&has(/電話した|訪問した|会った|連絡した|話した/)){const k=has(/訪問|会った/)?'訪問':'電話';return {s:`${short(a.v.name)}の「${d.v.name}」に、次の内容で記録します。`,h:`<div class="memo">${esc(t)}</div>`,b:`<button class="btn s lime" data-act="asRec" data-id="${d.id}" data-k="${k}" data-t="${esc(t)}">記録する</button>`}}
 if(a&&d&&has(/メール/)){setTimeout(()=>ACT.mailTo({id:d.id}),200);return {s:`${short(a.v.name)}へのメールを下書きしました。`}}
 if(a&&has(/引継|引き継/)){setTimeout(()=>ACT.handover({id:a.id}),200);return {s:`${short(a.v.name)}の引継ぎ書を作りました。`}}
 if(a&&d&&d.phase<WON&&has(/確度|状況|どう|見込み/))return {s:`${short(a.v.name)}「${d.v.name}」は、フェーズ「${PHASES[d.phase].name}」、自動判定${autoPct(d)}%です。`,h:row(facs(d).map(x=>[esc(x[0]),(x[1]>0?'+':'')+x[1]])),b:lnk('#/deals/'+d.id,'商談を開く')};
 if(a)return {s:`${short(a.v.name)}を開きました。`,go:'#/accounts/'+a.id};
 return {s:'聞き取れませんでした。会社名を入れるか、下の例を押してください。'}}
ACT.asTodo=(d,el)=>{el.disabled=true;busy(async()=>{await save('todo',uid('t'),{s:d.s.slice(0,300),d:d.d,tm:d.tm});A.msgs.push({s:'入れました。'});drawTalk()})};
ACT.asRec=(d,el)=>{el.disabled=true;const x=dealById(d.id);busy(async()=>{await addAct({k:d.k,s:d.k+'（音声で記録）',memo:d.t,deal:x.id,acc:x.acc});A.msgs.push({s:'記録しました。'});drawTalk()})};
function drawTalk(){const b=$('#talkBox');if(!A.open){b.innerHTML='';return}
 if(!$('#talk'))b.innerHTML=`<section id="talk" role="dialog" aria-label="AIアシスタント"><header>${ic('sparkles')}<b>AIアシスタント</b><button class="icon-btn" data-act="asSpk" id="spk" aria-label="声で返事"></button><button class="icon-btn" data-act="asClose" aria-label="閉じる">${ic('x')}</button></header><div class="msgs"></div><div class="lv0"></div><div class="sugg">${['今日の予定は？','明日10時に見積を送るのを覚えて','日報を作って','今日の後追いは？','今月の売上は？','危ない商談は？','更新が近い契約は？','入力漏れは？'].map(s=>`<button data-act="asSay" data-t="${s}">${s}</button>`).join('')}</div><form><button type="button" class="micb" data-act="asMic" aria-label="音声で入力">${ic('mic')}</button><input type="text" placeholder="話しかける、または入力する" aria-label="AIへの指示" autocomplete="off"></form></section>`,$('#talk form').onsubmit=e=>{e.preventDefault();const i=$('#talk form input');if(i.value.trim()){say(i.value.trim(),false);i.value=''}};
 $('#spk').innerHTML=ic('headphones');$('#spk').style.color=A.speak?'var(--lime)':'var(--ink3)';
 $('#talk .msgs').innerHTML=A.msgs.map(m=>`<div class="msg ${m.u?'u':'a'}">${esc(m.s)}${m.h||''}${m.b?`<div class="acts">${m.b}</div>`:''}</div>`).join('');$('#talk .msgs').scrollTop=1e6;
 $('#talk .lv0').innerHTML=A.state==='listening'?`<div class="wave">${Array.from({length:26},(_,i)=>`<i style="animation-delay:${(i*37)%70/100}s"></i>`).join('')}</div><div class="live">${esc(A.live||'聞いています')}</div>`:A.state==='thinking'?'<div class="live">考えています</div>':'';
 $('.micb').classList.toggle('on',A.state==='listening');$('#orb').className=A.state}
const setS=s=>{A.state=s;drawTalk();$('#orb').className=s};
function openTalk(){A.open=true;$('#bubble').hidden=true;if(!A.msgs.length)A.msgs.push({s:'会社名を入れて話しかけてください。調べもの、記録、メールの下書きができます。'});drawTalk()}
function say(t,voice){A.msgs.push({u:1,s:t});setS('thinking');setTimeout(()=>{let r;try{r=brain(t)}catch(e){r={s:'処理できませんでした'}}A.msgs.push(r);setS('idle');nav();if(r.go){if(innerWidth<860){A.open=false;drawTalk()}go(r.go)}if(voice&&A.speak)speak(r.s)},650)}
function speak(s){if(!window.speechSynthesis)return;speechSynthesis.cancel();const x=new SpeechSynthesisUtterance(s);x.lang='ja-JP';x.rate=1.1;x.onstart=()=>setS('speaking');x.onend=x.onerror=()=>setS('idle');speechSynthesis.speak(x)}
function listen(){openTalk();if(A.state==='listening'){A.rec?.stop();return}window.speechSynthesis?.cancel();
 if(!SR){A.msgs.push({s:'このブラウザは音声入力に対応していません。Google Chromeでお試しいただくか、文字で入力してください。'});drawTalk();return}
 const r=A.rec=new SR();let fin='',err=null;r.lang='ja-JP';r.interimResults=true;r.continuous=false;A.live='';
 r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;A.live=t;if(e.results[e.results.length-1].isFinal)fin=t;const l=$('.live');if(l)l.textContent=t};
 r.onerror=e=>{err=e.error};
 r.onend=()=>{A.state='idle';const t=(fin||A.live).trim();A.live='';if(t)say(t,true);else{if(err==='not-allowed'||err==='service-not-allowed')A.msgs.push({s:'マイクが許可されていません。ブラウザのアドレス欄からマイクを許可してください。'});else if(err&&err!=='aborted')A.msgs.push({s:'聞き取れませんでした。もう一度お話しください。'});setS('idle')}};
 try{r.start();setS('listening')}catch(e){setS('idle')}}
ACT.asSay=d=>say(d.t,false);ACT.asMic=listen;ACT.asClose=()=>{A.open=false;A.rec?.abort();window.speechSynthesis?.cancel();setS('idle')};ACT.asGo=d=>go(d.h);ACT.asSpk=()=>{A.speak=!A.speak;if(!A.speak)window.speechSynthesis?.cancel();drawTalk()};
/* 球体の描画：視線がカーソルを追い、状態で動きが変わる */
(()=>{const c=$('#orb canvas'),x=c.getContext('2d'),R=62,C=104;let mx=innerWidth/2,my=innerHeight/2,ex=0,ey=0,t=0,blink=0,amp=0;addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function fr(){const s=A.state,sp=s==='listening'?2.3:s==='thinking'?3.2:s==='speaking'?1.8:.75;t+=.016*sp;amp+=((s==='listening'?1:s==='speaking'?.75:s==='thinking'?.4:.12)-amp)*.08;
 const b=c.getBoundingClientRect(),dx=mx-(b.left+b.width/2),dy=my-(b.top+b.height/2),q=Math.hypot(dx,dy)||1,k=Math.min(1,q/260);ex+=(dx/q*15*k-ex)*.12;ey+=(dy/q*12*k-ey)*.12;
 x.clearRect(0,0,208,208);
 for(let i=0;i<3;i++){const p=(t*.55+i/3)%1;x.beginPath();x.arc(C,C,R+p*34*(.3+amp),0,7);x.strokeStyle=s==='listening'?`rgba(255,150,135,${(1-p)*.5*amp})`:`rgba(191,243,155,${(1-p)*.4*(amp+.12)})`;x.lineWidth=2;x.stroke()}
 x.save();x.beginPath();for(let a=0;a<=64;a++){const th=a/64*Math.PI*2,r=R+Math.sin(th*3+t*2.4)*3.4*amp+Math.sin(th*5-t*3.1)*2.6*amp;x[a?'lineTo':'moveTo'](C+Math.cos(th)*r,C+Math.sin(th)*r)}x.closePath();x.clip();
 x.fillStyle='#0b2a33';x.fillRect(0,0,208,208);x.globalCompositeOperation='lighter';
 [['22,163,148',0,44,60],['122,134,238',2.1,36,52],['191,243,155',4.2,40,44],['60,190,215',3.1,30,56]].forEach(([col,o,d,r],i)=>{const gx=C+Math.cos(t*(.9+i*.17)+o)*d,gy=C+Math.sin(t*(.7+i*.21)+o)*d,g=x.createRadialGradient(gx,gy,0,gx,gy,r+14*amp);g.addColorStop(0,`rgba(${col},.85)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(0,0,208,208)});
 x.globalCompositeOperation='source-over';let g=x.createRadialGradient(C,C,R*.5,C,C,R+4);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,14,18,.55)');x.fillStyle=g;x.fillRect(0,0,208,208);
 g=x.createLinearGradient(0,C-R,0,C-R+46);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(C,C-R+24,38,18,0,0,7);x.fill();x.restore();
 if(blink>0)blink-=.12;else if(Math.random()<.004)blink=1;const op=Math.max(.1,1-Math.sin(Math.max(0,blink)*Math.PI));const h=(s==='thinking'?7:s==='speaking'?12+Math.sin(t*9)*3:14)*op;
 x.fillStyle='#fff';[-15,15].forEach(o=>{x.beginPath();x.ellipse(C+o+ex,C+ey+2,6.6,Math.max(1.6,h),0,0,7);x.fill()});
 if(!still||!fr.n){fr.n=1;requestAnimationFrame(fr)}}fr()})();
$('#orb').onclick=()=>A.open?listen():openTalk();document.addEventListener('keydown',e=>{if(ME&&(e.metaKey||e.ctrlKey)&&e.key==='j'){e.preventDefault();listen()}});
(()=>{let t=null;try{t=sessionStorage.getItem(KEY)||localStorage.getItem(KEY)}catch(e){}if(t){TOKEN=t;start().catch(e=>{if(!e.auth){gate(e.message)}})}else gate()})();
