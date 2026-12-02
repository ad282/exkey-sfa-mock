/* 右下のAIアシスタント（音声・文字） */
const ALIAS={a1:['青嶺','せいれい','セイレイ'],a2:['みなも','水面'],a3:['そよぎ'],a4:['ノースリーフ'],a5:['灯り','あかり'],a6:['ひなた','日向'],a7:['ハルノ','はるの'],a8:['つむぎ','紬'],a9:['カナデ','かなで','奏'],a10:['オリエ','おりえ'],a11:['ソラトモ','そらとも'],a12:['リンクウッド']};
const A={open:false,state:'idle',msgs:[],voice:false,live:'',rec:null,speak:true};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#assistant').innerHTML=`<button id="orb" aria-label="AIに話しかける"><canvas width="208" height="208"></canvas><span class="mic">${ic('mic')}</span></button><div id="bubble" hidden></div><div id="talkBox"></div>`;
const findAcc=t=>{const n=norm(t);for(const[id,ws]of Object.entries(ALIAS))if(ws.some(w=>n.includes(norm(w))))return acc(id);return ACCOUNTS.find(a=>{const s=norm(a.v.name);return s.length>1&&(n.includes(s)||n.includes(s.replace(/歯科|商店|不動産|建設|クリニック|印刷|観光|動物病院|システム|ダイニング/,'').padEnd(3,'\u0000')))})};
const mainDeal=a=>DEALS.filter(d=>d.acc===a.id&&d.phase<WON).sort((x,y)=>y.phase-x.phase)[0]||DEALS.find(d=>d.acc===a.id);
const row=(L)=>`<table>${L.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const lnk=(h,l)=>`<button class="btn s" data-act="tkGo" data-h="${h}">${l}</button>`;
function brain(t){const a=findAcc(t),d=a&&mainDeal(a),u=USERS.find(x=>t.includes(x.name.split(' ')[0])),has=r=>r.test(t);
 if(has(/何ができ|使い方|ヘルプ/))return {s:'話しかけるだけで、調べもの・記録・メールの下書き・画面の移動ができます。',h:row([['「青嶺会に電話した。返事は来週」','活動を記録'],['「みなもの確度は？」','理由つきで回答'],['「そよぎ歯科にメール」','下書き'],['「入力漏れを埋めて」','候補を反映'],['「今月の着地は？」','予測']])};
 if(has(/日程調整|日程を調整|アポ/)){if(a)sc.acc=a.id;sc.tab='cal';return {s:a?`${short(a.v.name)}との日程候補を出しました。`:'日程調整を開きました。',go:'#/secretary'}}
 if(has(/返信/)&&!a){sc.tab='rep';return {s:`返信が必要なメールは${REPLY.length}通です。下書きを用意しました。`,go:'#/secretary'}}
 if(has(/週次|会議(の)?資料|営業会議/)){tmTab='wk';return {s:'最新の数字で、週次会議の資料を作りました。',go:'#/team'}}
 if(a&&d&&has(/提案書|見積|申込書|お礼状|1枚/)){const k=DOCK.find(x=>t.includes(x.slice(0,3)))||'社内説明用の1枚';sp.tab='doc';if(d.phase<WON){sp.deal=d.id;sp.kind=k;sp.doc=mkDoc(k,d);return {s:`${short(a.v.name)}の${k}を作りました。`,go:'#/support'}}}
 if(a&&has(/調べ|調査/)){sp.tab='res';sp.acc=sp.res=a.id;return {s:`${short(a.v.name)}の情報をまとめました。`,go:'#/support'}}
 if(has(/後追い|あとおい|追いかけ|タスク/)){const L=tkOpen();if(has(/承認|送って|送信/)&&L.length)return {s:`後追いのメールが${L.length}通あります。送ってよろしいですか。`,h:row(L.map(x=>[esc(short(aname(x.acc))),esc(x.trig)])),b:lnk('#/tasks','中身を確認')+`<button class="btn s lime" data-act="tkFollowAll">${L.length}通を承認</button>`};return {s:L.length?`今日の後追いは、メール${L.length}通と電話${CALLS.length}件です。メールは書いてあります。`:'今日の後追いは終わっています。',h:row(L.map(x=>[esc(short(aname(x.acc))),esc(x.trig)])),b:lnk('#/tasks','開く')}}
 if(has(/フォロー|ご無沙汰|様子うかがい/))return {s:`顧客フォローの候補は合計${CARE.reduce((s,e)=>s+careOpen(e),0)}件です。`,h:row(CARE.filter(e=>careOpen(e)).slice(0,7).map(e=>[esc(e.n),careOpen(e)+'件'])),b:lnk('#/care','開く')};
 if(has(/(全部|まとめて|すべて|全て).*承認|承認.*(全部|まとめて|すべて|全て)/)){const L=pending();if(!L.length)return {s:'承認待ちはありません。'};return {s:`${L.length}件あります。メールが${L.filter(x=>x.body).length}件含まれます。送る前に中身を確認してください。`,h:row(L.slice(0,6).map(x=>[esc(x.title),esc(short(aname(x.acc)))])),b:lnk('#/approvals','確認する')+`<button class="btn s lime" data-act="tkApAll">${L.length}件を承認</button>`}}
 if(has(/承認/))return {s:`承認待ちは${pending().length}件です。開きました。`,go:'#/approvals'};
 if(has(/入力漏れ|未入力|空いている/)){if(has(/埋め|反映|入力して|直して/)){const n=fillAll();redraw();return {s:n?`候補があった${n}項目を反映しました。残りは担当者に1問ずつ聞いています。`:'反映できる候補はもうありません。',b:lnk('#/quality','結果を見る')}}const L=SALES.map(x=>[x.name,openDeals().filter(y=>y.owner===x.id).reduce((s,y)=>s+missing(y).length,0)+'項目']);return {s:'担当ごとの入力漏れです。候補がある項目は、すぐに埋められます。',h:row(L),b:lnk('#/quality','一覧を開く')}}
 if(a&&has(/議事録|会議/)){const m=MEETINGS.filter(x=>x.acc===a.id).sort((x,y)=>x.date<y.date?1:-1)[0];if(!m)return {s:`${short(a.v.name)}の会議は見つかりませんでした。`};if(m.demo&&m.status==='予定'&&has(/作/)){simApply(m.id);redraw();return {s:'みなも住設の議事録を作り、商談に7項目を入力しました。御礼メールも下書きしています。',b:lnk('#/meetings/'+m.id,'議事録')+lnk('#/approvals','メールを確認')}}return {s:`${md(m.date)}の「${m.title}」を開きました。`,go:'#/meetings/'+m.id}}
 if(a&&has(/引継|引き継/)){setTimeout(()=>ACT.handover({id:a.id}),300);return {s:`${short(a.v.name)}の引継ぎ書を作りました。`}}
 if(a&&has(/メール/)){if(!d)return {s:'商談がないため、下書きできませんでした。'};const ex=pending().find(x=>x.acc===a.id&&x.body);if(ex){apSel=ex.id;apKind='all';return {s:`「${ex.title}」をすでに下書きしてあります。確認してください。`,go:'#/approvals'}}mkMail(d);return {s:`${short(a.v.name)}へのメールを下書きしました。送るのは承認してからです。`,go:'#/approvals'}}
 if(a&&has(/フェーズ|最終交渉|見極め|意思決定|共感|ヒアリングに/)){const p=PHASES.findIndex((x,i)=>i<WON&&t.includes(x.name.slice(0,4)));if(p>=0&&d)return {s:`${short(a.v.name)}を「${PHASES[p].name}」に変えます。よろしいですか。`,b:`<button class="btn s lime" data-act="tkPhase" data-id="${d.id}" data-i="${p}">変える</button>`}}
 if(a&&d&&has(/電話した|訪問した|会った|連絡した|話した|記録/)){const k=has(/訪問|会った/)?'訪問':'電話';d.acts.unshift({t:'12/02 '+now(),k,s:esc(t),o:usr(ME).name+'（音声で記録）',ai:1});const nx=t.split(/[。、]/).slice(1).join('、').trim();if(nx){log('AI',dname(d),'次のステップ',d.v.next,nx,'音声の指示');d.v.next=nx;d.src.next={t:'音声の指示'}}redraw();return {s:`${short(a.v.name)}の活動に「${k}」を記録しました。${nx?'次のステップも更新しています。':''}`,b:lnk('#/deals/'+d.id,'商談を開く')}}
 if(a&&d&&has(/確度|どう|状況|見込み/))return {s:`${short(a.v.name)}のAI確度は${aiPct(d)}%です。フェーズは「${PHASES[d.phase].name}」。`,h:row(d.facs.map(x=>[esc(x[0]),(x[1]>0?'+':'')+x[1]])),b:lnk('#/deals/'+d.id,'商談を開く')};
 if(a)return d&&!has(/取引先|会社/)?{s:`${short(a.v.name)}の商談を開きました。`,go:'#/deals/'+d.id}:{s:`${short(a.v.name)}を開きました。`,go:'#/accounts/'+a.id};
 if(has(/着地|売上|粗利|達成|数字/)){const k=monthStat();if(u&&GOALS[u.id]){const s=sum(rowsIn('2026-12','2026-12').filter(r=>r.owner===u.id),'sales');return {s:`${u.name}さんの今月の売上は${yen(s)}、達成率は${Math.round(s/GOALS[u.id]*100)}%です。`}}return {s:`今月の着地は${yen(k.s+k.exp)}の見込みです。目標に対して${Math.round((k.s+k.exp)/k.goal*100)}%です。`,h:row([['計上済み',yen(k.s)],['12月に決まる見込み',yen(k.exp)],['目標',yen(k.goal)]]),b:lnk('#/reports','レポート')}}
 if(has(/失注しそう|危な|下が|リスク|注意/)){const L=openDeals().filter(x=>aiPct(x)<PHASES[x.phase].pct).sort((x,y)=>(aiPct(x)-PHASES[x.phase].pct)-(aiPct(y)-PHASES[y.phase].pct)).slice(0,5);return {s:`注意したい商談は${L.length}件です。いちばん下がっているのは${short(aname(L[0].acc))}です。`,h:row(L.map(x=>[`<a class="link" href="#/deals/${x.id}">${esc(short(aname(x.acc)))}</a>`,esc(x.facs.filter(y=>y[1]<0)[0]?.[0]||''),aiPct(x)+'%']))}}
 if(has(/更新|終了|終わ|切れ/)){const L=DEALS.filter(x=>x.phase===WON&&!x.v.kaiyaku&&x.v.end>='2026-12-01'&&x.v.end<='2027-01-31');return {s:`来月末までにサービスが終わる契約は${L.length}件です。更新の案内は用意してあります。`,h:row(L.slice(0,6).map(x=>[esc(short(aname(x.acc)))+' '+x.v.name,md(x.v.end)])),b:lnk('#/reports','一覧')}}
 if(has(/年賀|あいさつ|挨拶/)){const n=nengaList().filter(x=>x.on).length;return {s:`年賀状は${n}社を選び、文面まで作ってあります。開きました。`,go:'#/care/nenga'}}
 if(has(/予定|会議|今日/)){const L=MEETINGS.filter(m=>m.date===TODAY).sort((x,y)=>x.time<y.time?-1:1);return {s:`今日の会議は${L.length}件です。`,h:row(L.map(m=>[m.time,esc(m.title),m.status])),b:lnk('#/meetings','会議を開く')}}
 if(has(/電話する|リード|見込み客|架電/))return {s:'メールに反応した人から順に並べました。',h:row(LEADS.filter(l=>l.click).map(l=>[esc(l.co),esc(l.name),l.score])),b:lnk('#/leads','リードを開く')};
 const n=NAV.flatMap(x=>x[1]).find(x=>t.includes(x[2].split('・')[0]));if(n)return {s:`${n[2]}を開きました。`,go:'#/'+n[0]};
 return {s:'すみません、うまく聞き取れませんでした。会社名を入れて話しかけてみてください。',h:row([['「今日の予定は？」'],['「青嶺会の状況は？」'],['「入力漏れを埋めて」']])}}
function drawTalk(){const b=$('#talkBox');if(!A.open){b.innerHTML='';return}
 if(!$('#talk'))b.innerHTML=`<section id="talk" role="dialog" aria-label="AIアシスタント"><header>${ic('sparkles')}<b>AIアシスタント</b><button class="icon-btn" data-act="tkSpeak" id="spk" aria-label="声で返事"></button><button class="icon-btn" data-act="tkClose" aria-label="閉じる">${ic('x')}</button></header><div class="msgs"></div><div class="lv0"></div><div class="sugg">${['今日の予定は？','今月の着地は？','危ない商談は？','今日の後追いは？','週次会議の資料を作って','みなもと日程調整','入力漏れを埋めて','みなもの議事録を作って','そよぎ歯科にメール','年賀状はどうなってる？'].map(s=>`<button data-act="tkSay" data-t="${s}">${s}</button>`).join('')}</div><form><button type="button" class="micb" data-act="tkMic" aria-label="音声で入力">${ic('mic')}</button><input type="text" placeholder="話しかける、または入力する" aria-label="AIへの指示" autocomplete="off"></form></section>`,$('#talk form').onsubmit=e=>{e.preventDefault();const i=$('#talk form input');if(i.value.trim()){say(i.value.trim(),false);i.value=''}};
 $('#spk').innerHTML=ic('headphones');$('#spk').style.color=A.speak?'var(--lime)':'var(--ink3)';
 $('#talk .msgs').innerHTML=A.msgs.map(m=>`<div class="msg ${m.u?'u':'a'}">${esc(m.s)}${m.h||''}${m.b?`<div class="acts">${m.b}</div>`:''}</div>`).join('');$('#talk .msgs').scrollTop=1e6;
 $('#talk .lv0').innerHTML=A.state==='listening'?`<div class="wave">${Array.from({length:26},(_,i)=>`<i style="animation-delay:${(i*37)%70/100}s"></i>`).join('')}</div><div class="live">${esc(A.live||'聞いています')}</div>`:A.state==='thinking'?'<div class="live">考えています</div>':'';
 $('.micb').classList.toggle('on',A.state==='listening');$('#orb').className=A.state}
const setS=s=>{A.state=s;drawTalk();$('#orb').className=s};
function openTalk(){A.open=true;$('#bubble').hidden=true;if(!A.msgs.length)A.msgs.push({s:'何でも話しかけてください。調べもの、記録、メールの下書きまで行います。'});drawTalk()}
function say(t,voice){A.msgs.push({u:1,s:t});setS('thinking');setTimeout(()=>{const r=brain(t);A.msgs.push(r);setS('idle');nav();if(r.go){if(innerWidth<860){A.open=false;drawTalk()}go(r.go)}if(voice&&A.speak)speak(r.s)},650)}
function speak(s){if(!window.speechSynthesis)return;speechSynthesis.cancel();const x=new SpeechSynthesisUtterance(s);x.lang='ja-JP';x.rate=1.1;x.onstart=()=>setS('speaking');x.onend=x.onerror=()=>setS('idle');speechSynthesis.speak(x)}
function listen(){openTalk();if(A.state==='listening'){A.rec?.stop();return}window.speechSynthesis?.cancel();
 if(!SR){A.msgs.push({s:'このブラウザは音声入力に対応していません。Google Chromeでお試しいただくか、文字で入力してください。'});drawTalk();return}
 const r=A.rec=new SR();let fin='',err=null;r.lang='ja-JP';r.interimResults=true;r.continuous=false;A.live='';
 r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;A.live=t;if(e.results[e.results.length-1].isFinal)fin=t;const l=$('.live');if(l)l.textContent=t};
 r.onerror=e=>{err=e.error};
 r.onend=()=>{A.state='idle';const t=(fin||A.live).trim();A.live='';if(t)say(t,true);else{if(err==='not-allowed'||err==='service-not-allowed')A.msgs.push({s:'マイクが許可されていません。ブラウザのアドレス欄からマイクを許可してください。'});else if(err&&err!=='aborted')A.msgs.push({s:'聞き取れませんでした。もう一度お話しください。'});setS('idle')}};
 try{r.start();setS('listening')}catch(e){setS('idle')}}
ACT.tkSay=d=>say(d.t,false);ACT.tkMic=listen;ACT.tkClose=()=>{A.open=false;A.rec?.abort();window.speechSynthesis?.cancel();setS('idle')};ACT.tkGo=d=>go(d.h);ACT.tkSpeak=()=>{A.speak=!A.speak;if(!A.speak)window.speechSynthesis?.cancel();drawTalk()};
ACT.tkApAll=()=>{const L=pending();L.forEach(a=>approve(a,true));A.msgs.push({s:`${L.length}件を承認しました。（モックのため実際には送信されません）`});drawTalk();redraw()};
ACT.tkFollowAll=()=>{const L=tkOpen();L.forEach(a=>approve(a,true));A.msgs.push({s:`${L.length}通を送りました。返信がなければ次を用意します。（モック）`});drawTalk();redraw()};
ACT.tkPhase=d=>{setPhase(d.id,+d.i);A.msgs.push({s:`「${PHASES[d.i].name}」に変えました。`});drawTalk()};
$('#orb').onclick=()=>A.open?listen():openTalk();
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='j'){e.preventDefault();listen()}});
/* 画面ごとのひとこと */
const HINT={home:'青嶺会の御礼メール、送付期限は明日です。声で「承認」と言えば開きます',quality:'「入力漏れを埋めて」と話しかけてください',deals:'「青嶺会の状況は？」と聞いてください',meetings:'「みなもの議事録を作って」で動きを見られます',secretary:'「みなもと日程調整して」と頼めます',team:'「週次会議の資料を作って」と話しかけてください',care:'喪中・解約・連絡NGの取引先は外しておきました',tasks:'「後追いを全部承認して」と話しかけてください',reports:'「今月の着地は？」と聞いてください',leads:'反応があった人から順に並べています'};const seen={};
function hint(){const k=(location.hash.slice(2)||'home').split('/')[0];const b=$('#bubble');b.hidden=true;if(A.open||seen[k]||!HINT[k])return;setTimeout(()=>{if(A.open||k!==(location.hash.slice(2)||'home').split('/')[0])return;seen[k]=1;b.textContent=HINT[k];b.hidden=false;setTimeout(()=>b.hidden=true,9000)},1600)}
$('#bubble').onclick=openTalk;addEventListener('hashchange',hint);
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
route();hint();
