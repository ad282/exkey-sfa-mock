const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
const yen=n=>'¥'+Math.round(n||0).toLocaleString('ja-JP');
const man=n=>(n/1e4).toLocaleString('ja-JP',{maximumFractionDigits:n<1e6?1:0})+'万円';
const md=d=>d?`${+d.slice(5,7)}/${+d.slice(8,10)}`:'—';
const av=(id,s)=>{const u=usr(id);return `<span class="av ${s||''} ${u.name==='AI'?'ai':''}" title="${esc(u.name)}">${esc(u.name==='AI'?'AI':u.name[0])}</span>`};
const aname=id=>acc(id)?.v.name||'';
const short=n=>n.replace(/株式会社|医療法人 |税理士法人/g,'').replace(/^.+ (?=.+クリニック)/,'');
const now=()=>{const d=new Date();return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
const dealById=id=>DEALS.find(d=>d.id===id),mtg=id=>MEETINGS.find(m=>m.id===id);
const openDeals=()=>DEALS.filter(d=>d.phase<WON);
const pending=()=>APPROVALS.filter(a=>!a.done);
const VIEWS={},ACT={};
const NAV=[
 ['',[['home','layout-dashboard','ホーム'],['approvals','inbox','承認センター']]],
 ['秘書',[['secretary','calendar-check','AI秘書'],['meetings','video','会議・議事録'],['tasks','list-checks','AIタスク・後追い']]],
 ['営業サポート',[['support','file-text','資料・企業調査'],['care','gift','顧客フォロー'],['mail','send','メール配信'],['quality','shield-check','入力漏れゼロ']]],
 ['営業マネジメント',[['team','target','チーム・目標'],['sales','coins','月次売上'],['reports','chart-column','レポート']]],
 ['顧客データ',[['deals','handshake','商談'],['accounts','building-2','取引先'],['contacts','contact','責任者・名刺'],['leads','users','リード'],['activities','activity','活動記録']]],
 ['管理',[['agents','bot','AIエージェント'],['settings','settings','設定']]],
];
function nav(){const cur=(location.hash.slice(2)||'home').split('/')[0];
 $('#nav').innerHTML=NAV.map(([h,xs])=>(h?`<h3>${h}</h3>`:'')+xs.map(([k,i,l])=>{const n=k==='approvals'?pending().length:k==='secretary'?REPLY.length:k==='tasks'?tkOpen().length+CALLS.length:k==='quality'?openDeals().reduce((s,d)=>s+missing(d).length,0):0;return `<a href="#/${k}" class="${cur===k?'on':''}" ${cur===k?'aria-current="page"':''}>${ic(i)}${l}${n?`<em>${n}</em>`:''}</a>`}).join('')).join('');
 $('.bell').innerHTML=ic('bell')+(pending().length?`<span class="dot">${pending().length}</span>`:'');}
function route(){closeLayer();const [k,id,sub]=(location.hash.slice(2)||'home').split('/');document.body.classList.remove('shownav');
 const v=VIEWS[k]||VIEWS.home;$('#main').innerHTML=v(id,sub);$('#main').classList.remove('in');void $('#main').offsetWidth;$('#main').classList.add('in');roll();nav();window.scrollTo(0,0);(VIEWS[k+'$']||(()=>{}))(id);}
const redraw=()=>{const y=scrollY;const [k,id,sub]=(location.hash.slice(2)||'home').split('/');$('#main').innerHTML=(VIEWS[k]||VIEWS.home)(id,sub);(VIEWS[k+'$']||(()=>{}))(id);nav();scrollTo(0,y)};
const go=h=>{if(location.hash===h)route();else location.hash=h};
addEventListener('hashchange',route);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a&&a.dataset.act==='ovClose'&&e.target!==a)return;if(a&&a!==e.target&&e.target.closest('select,input,textarea')&&!e.target.dataset.act)return;if(a){if(a.tagName!=='INPUT'&&a.tagName!=='SELECT')e.preventDefault();if(a.tagName==='SELECT')return;ACT[a.dataset.act]?.(a.dataset,a,e);return}
 const g=e.target.closest('[data-go]');if(g&&!e.target.closest('a,button,input,select'))go(g.dataset.go)});
document.addEventListener('change',e=>{const a=e.target.closest('[data-chg]');if(a)ACT[a.dataset.chg]?.(a.dataset,a,e)});
document.addEventListener('input',e=>{const a=e.target.closest('[data-inp]');if(a)ACT[a.dataset.inp]?.(a.dataset,a,e)});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();ACT.palette()}if(e.key==='Escape'){if($('#layer').innerHTML)closeLayer()}
 if(e.key==='Enter'&&e.target.matches?.('[data-go][tabindex]'))go(e.target.dataset.go);if(e.key==='Enter'&&e.target.matches?.('li[data-act][tabindex]'))e.target.click()});
function toast(m,undo){const t=document.createElement('div');t.className='toast';t.innerHTML=`<span>${esc(m)}</span>`;if(undo){const b=document.createElement('button');b.textContent='取り消す';b.onclick=()=>{undo();t.remove()};t.append(b)}$('#toasts').append(t);setTimeout(()=>t.remove(),undo?7000:3600)}
const closeLayer=()=>{$('#layer').innerHTML=''};
function modal(title,body,foot='',w=''){ $('#layer').innerHTML=`<div class="ov" data-act="ovClose"><div class="modal ${w}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="icon-btn" data-act="close" aria-label="閉じる">${ic('x')}</button></header><div class="in">${body}</div>${foot?`<footer>${foot}</footer>`:''}</div></div>`;$('#layer .modal').querySelector('input,textarea,select')?.focus()}
ACT.close=closeLayer;ACT.ovClose=(d,el,e)=>{if(e.target===el)closeLayer()};
ACT.toggleNav=()=>{document.body.classList.toggle(innerWidth<=860?'shownav':'nonav')};
ACT.meMenu=()=>modal('ログイン中のアカウント',`<p>内田（管理者）</p><p class="sub">Google とサイボウズに連携済み。画面右下のAIに、声または文字で指示できます。</p>`,`<button class="btn p" data-act="close">閉じる</button>`);
const hd=(t,p,r='',crumb='')=>`<div class="ph"><div>${crumb}<h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r?`<div class="r">${r}</div>`:''}</div>`;
const crumb=(h,l)=>`<a class="crumb" href="${h}">${l}</a>`;
const panel=(t,b,r='',c='')=>`<section class="panel ${c}">${t?`<div class="hd">${t}${r?`<span class="r">${r}</span>`:''}</div>`:''}<div class="bd">${b}</div></section>`;
const aiChip=t=>`<span class="chip ai">${ic('sparkles')}${t}</span>`;
const log=(who,obj,fld,a,b,src)=>HISTORY.unshift({t:'12/02 '+now(),who,obj,fld,a:a===''||a==null?'（空欄）':String(a),b:String(b),src});
const dname=d=>`商談 ${short(aname(d.acc))} ${d.v.name}`;
const fmt=(fd,x)=>{if(x===undefined||x===null||x==='')return '';if(fd.type==='金額')return yen(x);if(fd.type==='チェック')return x?'はい':'';if(Array.isArray(x))return x.join('、');return String(x)};
function csv(name,rows){const t='﻿'+rows.map(r=>r.map(c=>{let s=String(c??'');if(/^[=+\-@]/.test(s)&&isNaN(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([t],{type:'text/csv'}));const a=document.createElement('a');a.href=u;a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);toast(`${name}.csv を書き出しました`)}
/* 図 */
const RAMP=['#d6f7ea','#96dfc8','#56c2a9','#239d8a','#14776b'];
function ring(p,size=66,label){const r=size/2-6,c=2*Math.PI*r,q=Math.min(p,100);return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${Math.round(p)}%" style="flex:none"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="7"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#e9f6f3" stroke-width="7" stroke-linecap="butt" class="rg" style="--c:${c}" stroke-dasharray="${c*q/100} ${c}" transform="rotate(-90 ${size/2} ${size/2})"/><text x="50%" y="50%" dy=".36em" text-anchor="middle" fill="#fff" font-size="${size*.21}">${label||Math.round(p)+'%'}</text></svg>`}
function donut(items,c1,c2){const tot=items.reduce((s,x)=>s+x.v,0),R=82,c=2*Math.PI*R;let o=0;return `<svg viewBox="0 0 220 220" width="220" style="max-width:100%" role="img" aria-label="${esc(c2)}">`+items.map((x,i)=>{const l=c*x.v/tot,s=`<circle cx="110" cy="110" r="${R}" fill="none" stroke="${RAMP[i]}" stroke-width="36" stroke-dasharray="${Math.max(0,l-2.5)} ${c}" stroke-dashoffset="${-o}" transform="rotate(-90 110 110)" data-tip="${esc(x.l)}\n${man(x.v)}（${x.n}件）"/>`;o+=l;return s}).join('')+`<circle cx="110" cy="110" r="62" fill="rgba(12,24,29,.75)"/><text x="110" y="107" text-anchor="middle" fill="#fff" font-size="21" font-weight="300">${c1}</text><text x="110" y="128" text-anchor="middle" fill="#c3d3d4" font-size="11">${c2}</text></svg>`}
function lines(labels,series,h=230){const W=760,L=54,B=26,T=16,Rr=78,max=Math.ceil(Math.max(...series.flatMap(s=>s.d))/2e6)*2e6,n=labels.length,x=i=>L+(W-L-Rr)*i/(n-1),y=v=>T+(h-T-B)*(1-v/max);
 let g='';for(let k=0;k<=4;k++){const v=max*k/4;g+=`<line x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(255,255,255,.1)"/><text x="${L-9}" y="${y(v)+4}" text-anchor="end" fill="#93a9ad" font-size="11">${v/1e4}万</text>`}
 labels.forEach((l,i)=>{if(i%2===n%2^1||n<8)g+=`<text x="${x(i)}" y="${h-6}" text-anchor="middle" fill="#93a9ad" font-size="11">${l}</text>`});
 series.forEach((s,k)=>{const p=s.d.map((v,i)=>`${x(i)},${y(v)}`).join(' ');if(k===0)g+=`<polygon points="${x(0)},${y(0)} ${p} ${x(n-1)},${y(0)}" fill="${s.c}" opacity=".12"/>`;g+=`<polyline points="${p}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(n-1)}" cy="${y(s.d[n-1])}" r="4.5" fill="${s.c}" stroke="#20343b" stroke-width="2"/><text x="${x(n-1)+11}" y="${y(s.d[n-1])+4}" fill="#f3faf8" font-size="12">${s.n} ${Math.round(s.d[n-1]/1e4)}万</text>`});
 const bw=(W-L-Rr)/(n-1);labels.forEach((l,i)=>g+=`<rect x="${x(i)-bw/2}" y="${T}" width="${bw}" height="${h-T-B}" fill="transparent" data-tip="${l}\n${series.map(s=>s.n+' '+yen(s.d[i])).join('\n')}"/>`);
 return `<svg viewBox="0 0 ${W} ${h}" width="100%" role="img" aria-label="${series.map(s=>s.n).join('と')}の月別推移">${g}</svg>`}
const legend=s=>`<span class="sub" style="display:flex;gap:16px">${s.map(x=>`<span style="display:inline-flex;gap:6px;align-items:center"><i style="width:14px;height:3px;border-radius:2px;background:${x.c}"></i>${x.n}</span>`).join('')}</span>`;
const hbar=(p,w)=>`<div class="bar-h ${w?'w':''}"><b style="width:${Math.max(2,Math.min(100,p))}%"></b></div>`;
document.addEventListener('mousemove',e=>{const t=e.target.closest?.('[data-tip]'),b=$('#tip');if(!t){b.style.display='none';return}b.textContent=t.dataset.tip;b.style.display='block';const w=b.offsetWidth,h=b.offsetHeight;b.style.left=Math.min(innerWidth-w-8,e.clientX+14)+'px';b.style.top=Math.max(8,e.clientY-h-12)+'px'});
/* 検索 */
ACT.palette=()=>{$('#layer').innerHTML=`<div class="ov" data-act="ovClose"><div class="cmd" role="dialog" aria-label="検索"><input type="text" data-inp="palInp" placeholder="会社名の一部、担当者名、商談名" aria-label="検索語"><ul id="pal"></ul></div></div>`;ACT.palInp({}, $('.cmd input'));$('.cmd input').focus();
 $('.cmd input').onkeydown=e=>{const l=$$('#pal li');let i=l.findIndex(x=>x.classList.contains('on'));if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();l[i]?.classList.remove('on');i=(i+(e.key==='ArrowDown'?1:-1)+l.length)%l.length;l[i]?.classList.add('on');l[i]?.scrollIntoView({block:'nearest'})}if(e.key==='Enter'&&!e.isComposing)l[Math.max(i,0)]?.click()}};
const norm=s=>s.replace(/株式会社|医療法人|税理士法人|\s/g,'').toLowerCase();
ACT.palInp=(d,el)=>{const q=norm(el.value);const r=[];
 ACCOUNTS.forEach(a=>{if(!q||norm(a.v.name).includes(q))r.push(['building-2',a.v.name,'取引先','#/accounts/'+a.id])});
 CONTACTS.forEach(c=>{if(q&&norm(c.name).includes(q))r.push(['contact',c.name+'（'+short(aname(c.acc))+'）','責任者','#/accounts/'+c.acc])});
 DEALS.forEach(x=>{if(q&&norm(aname(x.acc)+x.v.name).includes(q))r.push(['handshake',short(aname(x.acc))+' '+x.v.name,PHASES[x.phase].name,'#/deals/'+x.id])});
 $('#pal').innerHTML=r.slice(0,12).map((x,i)=>`<li class="${i?'':'on'}" data-act="palGo" data-h="${x[3]}">${ic(x[0])}<span>${esc(x[1])}</span><span>${esc(x[2])}</span></li>`).join('')||`<li>「${esc(el.value)}」に合うデータはありません</li>`};
ACT.palGo=d=>{closeLayer();go(d.h)};
$('.top .icon-btn').innerHTML=ic('menu');$('.i-search').innerHTML=ic('search');$('.me').innerHTML=av(ME);

/* 動き：数字のカウントアップと、パネルをなぞる光 */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function roll(){if(calm||document.hidden)return;$$('[data-cnt],[data-roll]').forEach(el=>{const full=el.textContent,m=full.match(/[\d,]+/);if(!m)return;const to=+m[0].replace(/,/g,''),t0=performance.now();const st=t=>{if(!document.contains(el))return;const p=Math.min(1,(t-t0)/900),e=1-Math.pow(1-p,4);el.textContent=p<1?full.replace(m[0],Math.round(to*e).toLocaleString()):full;if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}
document.addEventListener('pointermove',e=>{const p=e.target.closest?.('.panel,.card');if(p){const r=p.getBoundingClientRect();p.style.setProperty('--mx',e.clientX-r.left+'px');p.style.setProperty('--my',e.clientY-r.top+'px')}},{passive:true});
