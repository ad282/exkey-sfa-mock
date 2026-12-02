/* 表示データはすべて架空です。実在の企業・人物とは関係ありません。 */
const TODAY='2026-12-02';
const ME='u2';
const USERS=[
 {id:'u1',name:'高橋 蓮',role:'管理者',mail:'takahashi@example.co.jp',team:'営業1課',g:true,c:true},
 {id:'u2',name:'中村 葵',role:'社員',mail:'nakamura@example.co.jp',team:'営業1課',g:true,c:true},
 {id:'u3',name:'佐々木 悠斗',role:'社員',mail:'sasaki@example.co.jp',team:'営業1課',g:true,c:true},
 {id:'u4',name:'森 美咲',role:'社員',mail:'mori@example.co.jp',team:'営業2課',g:true,c:true},
 {id:'u5',name:'小川 大地',role:'社員',mail:'ogawa@example.co.jp',team:'営業2課',g:true,c:false},
 {id:'u6',name:'石井 玲奈',role:'社員',mail:'ishii@example.co.jp',team:'営業2課',g:true,c:true},
 {id:'u7',name:'社外パートナーA',role:'社外パートナー',mail:'partner-a@example.com',team:'社外',g:false,c:false},
];
let PHASES=[
 {name:'商談見極め',pct:10,kind:'進行中'},
 {name:'課題ニーズのヒアリング',pct:30,kind:'進行中'},
 {name:'提案のメリット・価値に共感',pct:50,kind:'進行中'},
 {name:'意思決定者に価値を認識',pct:70,kind:'進行中'},
 {name:'最終交渉',pct:90,kind:'進行中'},
 {name:'申込書受け入れ',pct:100,kind:'受注'},
 {name:'失注',pct:0,kind:'失注'},
];
const WON=5,LOST=6;
const BIZ=['Forgent','Quantee','MEO','WEB広告','LP制作','全般'];
const SERVICES=['MEO','MEO(無料)','MEO増額','MEO管理','MEO初期費用','リスティング広告','Facebook広告','LINE広告','Twitter広告','YouTube広告','WEB広告増額','SEO','VSEO','LP制作','HP制作','HP保守管理','サイト運営','コンサルティング','その他サービス','LPO','Quantee','Quantee_無料トライアル','SNS運用','review key','AI CALL','Forgent','QuanteeAD'];
const APO=['自力','テレアポ(アウトバウンド)','紹介','代理店','広告経由(インバウンド)','セミナー(インバウンド)','メール送付(アウトバウンド)','SEO＋その他','メディアレーダー(インバウンド)','DXPO(オンライン)','DXPO(オフライン)'];
const RANKS=['A(最注力顧客)','B(注力顧客)','C(フォロー顧客)','D(顧客)'];
const INDUSTRIES=['内科','歯科','美容外科','飲食店','不動産','住宅設備','IT企業','税理士','人材','物流','食品','建設','印刷','観光','動物病院','電力'];

/* ---------- 項目の設定（この並び順＝画面の並び順） ---------- */
const f=(key,label,type,sec,o={})=>({key,label,type,sec,...o});
let FIELDS={
 deal:[
  f('name','商談名','文字','基本',{req:1}),f('account','取引先名','社員・取引先','基本',{req:1,ro:1}),f('owner','商談所有者','社員・取引先','基本',{ro:1}),
  f('biz','事業','選択（1つ）','基本',{opts:BIZ}),f('phase','フェーズ','選択（1つ）','基本',{req:1,ro:1}),f('pct','確度 (%)','自動','基本',{ro:1}),
  f('close','完了予定日','日付','基本',{req:1}),f('service','サービス','選択（複数）','基本',{opts:SERVICES}),f('type','種別','選択（1つ）','基本',{opts:['新規','既存']}),
  f('next','次のステップ','文字','基本'),f('desc','説明','長文','基本'),
  f('ms','月額売上(税込)','金額','金額'),f('mg','月額粗利(税抜)','金額','金額'),f('ys','年間売上（契約時想定）','金額','金額'),f('yg','年間粗利（契約時想定）','金額','金額'),
  f('upsell','アップセル金額','金額','金額'),f('handgp','引継ぎ時粗利','金額','金額'),f('zougaku','増額','チェック','金額'),
  f('method','月次金額算出方法','選択（1つ）','サービス期間・契約状態',{opts:['月割','日割','一括']}),f('start','サービス開始日','日付','サービス期間・契約状態'),f('end','サービス終了日','日付','サービス期間・契約状態'),
  f('months','サービス提供月数','自動','サービス期間・契約状態',{ro:1}),f('days','サービス提供日数','自動','サービス期間・契約状態',{ro:1}),
  f('tstart','トライアル開始','日付','サービス期間・契約状態'),f('tend','トライアル終了','日付','サービス期間・契約状態'),f('renew','更新回数','数値','サービス期間・契約状態'),
  f('keizoku','継続サービス','チェック','サービス期間・契約状態'),f('kaiyaku','解約','チェック','サービス期間・契約状態'),f('pause','運用停止中','チェック','サービス期間・契約状態'),
  f('apo','アポ経路','選択（1つ）','経緯・分類',{opts:APO}),f('juchu','受注経路','選択（1つ）','経緯・分類',{opts:['自力','社内紹介','引継ぎ','インバウンド']}),
  f('shokai','紹介案件','チェック','経緯・分類'),f('hikitsugi','引き継ぎ案件','チェック','経緯・分類'),f('shanai','社内引継ぎ・紹介案件','チェック','経緯・分類'),f('anken','案件化','チェック','経緯・分類'),
  f('shot','ショット商材','チェック','経緯・分類'),f('seisaku','制作案件','チェック','経緯・分類'),f('web','WEB広告案件','チェック','経緯・分類'),
  f('rank','顧客ランク','選択（1つ）','経緯・分類',{opts:RANKS}),f('hearing','ヒアリング日','日付','経緯・分類'),f('teian','提案日','日付','経緯・分類'),
  f('shiryoYotei','資料完成予定日','日付','経緯・分類'),f('shiryo','資料提出日','日付','経緯・分類'),f('ketsuron','結論日','日付','経緯・分類'),f('lost','失注理由','文字','経緯・分類'),
 ],
 account:[
  f('name','取引先名','文字','基本情報',{req:1}),f('owner','取引先所有者','社員・取引先','基本情報',{ro:1}),f('type','種別','選択（1つ）','基本情報',{opts:['新規顧客','既存顧客','代理店']}),
  f('industry','業種','選択（1つ）','基本情報',{opts:INDUSTRIES}),f('rank','顧客ランク','選択（1つ）','基本情報',{opts:RANKS}),f('oem','OEM代理店','チェック','基本情報'),f('agency','代理店','選択（1つ）','基本情報',{opts:['代理店A','代理店B','代理店C']}),
  f('parent','親取引先','社員・取引先','基本情報'),f('emp','従業員数','数値','基本情報'),f('web','Web サイト','文字','基本情報'),f('tel','電話','文字','基本情報'),f('addr','住所（本社）','文字','基本情報'),f('baddr','住所（請求先）','文字','基本情報'),f('desc','説明','長文','基本情報'),
  f('kaiyaku','解約顧客','チェック','状態フラグ'),f('mailng','メルマガNG','チェック','状態フラグ'),f('contactng','直接連絡NG','チェック','状態フラグ'),f('survey','アンケート回答済み','チェック','状態フラグ'),
  f('billto','請求先','社員・取引先','請求情報'),f('billname','請求書送付先担当者','文字','請求情報'),f('billmail','請求書送付先メールアドレス','文字','請求情報'),f('billcc','CCメールアドレス','文字','請求情報'),f('billnote','請求書送付備考','長文','請求情報'),
 ],
 contact:[
  f('account','取引先名','社員・取引先','基本情報',{req:1,ro:1}),f('name','名前','文字','基本情報',{req:1}),f('title','役職','文字','基本情報'),f('mail','メール','文字','基本情報'),f('tel','電話','文字','基本情報'),f('mobile','携帯','文字','基本情報'),
  f('tel2','電話②','文字','基本情報'),f('fax','Fax','文字','基本情報'),f('surveyng','アンケート送付NG','チェック','基本情報'),f('addr','住所（郵送先）','文字','基本情報'),
 ]};
const SECTIONS={deal:['基本','金額','サービス期間・契約状態','経緯・分類'],account:['基本情報','状態フラグ','請求情報'],contact:['基本情報']};

/* ---------- 取引先・責任者・商談 ---------- */
let _s=20261202;const rnd=()=>{_s=(_s*1664525+1013904223)%4294967296;return _s/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
const pad=n=>String(n).padStart(2,'0');
const addDays=(d,n)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`};
const addMonths=(d,n)=>{const x=new Date(d+'T00:00:00');x.setMonth(x.getMonth()+n);return `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`};
const HAND=[
 ['a1','医療法人 青嶺会 青嶺メディカルクリニック','内科',0,'u2','東京都','42','本田 智','理事長'],
 ['a2','株式会社みなも住設','住宅設備',0,'u2','神奈川県','68','瀬川 亮','営業部長'],
 ['a3','そよぎ歯科クリニック','歯科',1,'u3','埼玉県','14','水島 香','院長'],
 ['a4','株式会社ノースリーフ工房','IT企業',1,'u4','東京都','120','大谷 圭','執行役員'],
 ['a5','株式会社灯りやキッチン','飲食店',1,'u5','千葉県','210','藤堂 海','代表取締役'],
 ['a6','ひなた台税理士法人','税理士',2,'u6','東京都','24','宮下 純','代表社員'],
 ['a7','株式会社ハルノ木不動産','不動産',0,'u3','大阪府','55','野崎 司','マーケティング部長'],
 ['a8','つむぎ野美容クリニック','美容外科',0,'u4','東京都','38','有馬 凛','事務長'],
 ['a9','株式会社カナデ路物流','物流',2,'u5','愛知県','310','黒木 誠','総務部長'],
 ['a10','株式会社オリエ庵食品','食品',1,'u6','静岡県','140','白石 望','経営企画室長'],
 ['a11','株式会社ソラトモ台電力','電力',0,'u1','東京都','88','桐生 翼','代表取締役'],
 ['a12','株式会社リンクウッド人材舎','人材',1,'u2','東京都','46','真田 光','取締役'],
];
const PREF=['東京都','神奈川県','埼玉県','千葉県','大阪府','愛知県','福岡県','北海道'];
const NA=['ことの葉','あさぎり','しらなみ','ゆうなぎ','はなさき','つきしろ','みねうた','すずかぜ','わかば野','くれない','ふじなみ','あまね','たちばな野','いろは坂','こはく','なごみ野','みずほ台','かざはや','ときわ野','うらら','しののめ','ひいらぎ','まほろば','さくら瀬'];
const NB=[['歯科','歯科'],['商店','食品'],['不動産','不動産'],['建設','建設'],['クリニック','内科'],['印刷','印刷'],['観光','観光'],['動物病院','動物病院'],['システム','IT企業'],['ダイニング','飲食店']];
const LN=['青山','片桐','久我','志村','滝本','永瀬','浜田','丸尾','矢島','若宮','遠山','風間'],FN=['悠','陽','湊','茜','律','楓','新','千尋','樹','環','司','薫'];
const mkContact=(id,acc,name,title)=>({id,acc,name,title,mail:`${id}@example.com`,tel:'03-0000-0000',mobile:'090-0000-0000',score:Math.round(rnd()*140),last:addDays(TODAY,-Math.floor(rnd()*60))});
let ACCOUNTS=[],CONTACTS=[];
HAND.forEach(([id,name,ind,rk,owner,pref,emp,cn,ct])=>{
 ACCOUNTS.push({id,owner,v:{name,type:'既存顧客',industry:ind,rank:RANKS[rk],emp,web:`https://${id}.example.com`,tel:'03-0000-0000',addr:pref+' ○○市○○1-2-3',baddr:pref+' ○○市○○1-2-3',desc:'',billname:cn,billmail:`${id}-bill@example.com`}});
 CONTACTS.push(mkContact('c'+id.slice(1),id,cn,ct));
});
CONTACTS.push(mkContact('c101','a1','倉田 実','事務長'),mkContact('c102','a2','江口 湊','代表取締役'),mkContact('c107','a7','堀内 環','代表取締役'),mkContact('c108','a8','椎名 玲','院長'));
NA.forEach((n,i)=>{const [s,ind]=NB[i%NB.length],id='b'+(i+1),pref=pick(PREF),owner=USERS[i%6].id;
 const med=/歯科|クリニック|動物病院/.test(s);
 ACCOUNTS.push({id,owner,v:{name:med?n+s:'株式会社'+n+s,type:i%7==0?'新規顧客':'既存顧客',industry:ind,rank:RANKS[1+Math.floor(rnd()*3)],emp:String(8+Math.floor(rnd()*150)),web:`https://${id}.example.com`,tel:'03-0000-0000',addr:pref+' ○○市○○1-2-3',baddr:'',desc:'',kaiyaku:i%11==10,mailng:i%9==8,contactng:i%13==12}});
 CONTACTS.push(mkContact('cb'+(i+1),id,pick(LN)+' '+pick(FN),med?'院長':pick(['代表取締役','部長','マネージャー','店長'])));
});
const acc=id=>ACCOUNTS.find(a=>a.id===id),usr=id=>USERS.find(u=>u.id===id)||{name:'AI'};
const FAC={
 up:[['決裁者が同席した',8,'議事録'],['導入時期を先方から質問',6,'議事録'],['資料を2回以上閲覧',5,'メール'],['具体的な予算額の発言あり',9,'議事録'],['返信が24時間以内',4,'メール']],
 dn:[['9日以上やり取りなし',-9,'メール'],['競合の相見積もりに言及',-7,'議事録'],['決裁者と未接触',-8,'議事録'],['「社内で検討」が2回続いた',-6,'議事録'],['次回日程が未設定',-5,'予定表']]};
let DEALS=[];
const D=(id,a,biz,phase,ms,mg,close,facs,v={},src={})=>{const A=acc(a);
 DEALS.push({id,acc:a,owner:A.owner,phase,facs,src,v:{name:biz==='全般'?'コンサルティング':biz,biz,close,service:[({Forgent:'Forgent',Quantee:'Quantee',MEO:'MEO','WEB広告':'リスティング広告','LP制作':'LP制作','全般':'コンサルティング'})[biz]],ms,mg,ys:ms*12,yg:mg*12,rank:A.v.rank,type:'新規',web:biz==='WEB広告',seisaku:biz==='LP制作',...v},log:[],acts:[]});};
D('d1','a1','Forgent',2,330000,200000,'2026-12-25',[['理事長（決裁者）が同席し価値に言及',12,'12/1 議事録'],['具体的な予算額の発言あり',9,'12/1 議事録'],['開始希望が「1月から」と明確',6,'12/1 議事録'],['他社1社と比較中',-6,'12/1 議事録']],
 {next:'12/8までに見積と導入スケジュールを提出',hearing:'2026-11-17',teian:'2026-12-01',apo:'セミナー(インバウンド)',juchu:'インバウンド',anken:true,desc:'予約電話・問診の転記に1日約3時間。受付2名が年内に1名退職予定。'},
 {next:{m:'m1',q:11},desc:{m:'m1',q:3},teian:{m:'m1',q:0}});
D('d2','a2','WEB広告',2,480000,96000,'2026-12-28',[['部長が効果に納得と発言',5,'11/20 議事録'],['決裁者（社長）と未接触',-8,'11/20 議事録'],['次回日程が設定済み',3,'予定表']],{next:'12/2 提案MTGで社長に同席いただく',hearing:'2026-11-20',apo:'紹介',shokai:true,anken:true});
D('d3','a3','MEO',3,55000,38000,'2026-12-18',[['院長から導入時期の質問',6,'11/28 議事録'],['返信が24時間以内',4,'メール']],{next:'申込書の送付',hearing:'2026-11-12',teian:'2026-11-28',shiryo:'2026-11-29',apo:'テレアポ(アウトバウンド)'});
D('d4','a4','Quantee',4,198000,140000,'2026-12-11',[['契約書のひな型を依頼された',5,'メール'],['法務確認で1週間停止',-6,'メール']],{next:'法務確認の回答待ち',hearing:'2026-10-21',teian:'2026-11-06',shiryo:'2026-11-07',apo:'広告経由(インバウンド)',juchu:'インバウンド'});
D('d5','a5','MEO',1,120000,82000,'2027-01-15',[['9日以上やり取りなし',-9,'メール'],['決裁者と未接触',-8,'議事録']],{hearing:'2026-11-18'});
D('d6','a6','LP制作',2,80000,40000,'2026-12-22',[['資料を3回閲覧',5,'メール'],['年末で担当が多忙と発言',-6,'議事録']],{next:'構成案の提出',hearing:'2026-11-10',teian:'2026-11-25',apo:'メール送付(アウトバウンド)'});
D('d7','a7','WEB広告',4,900000,180000,'2026-12-10',[['代表から発注意向の発言',4,'11/30 議事録'],['競合の値下げ提案あり',-9,'11/30 議事録']],{next:'手数料の最終調整',hearing:'2026-10-08',teian:'2026-11-02',shiryo:'2026-11-02',ketsuron:'2026-12-10',apo:'自力'});
D('d8','a8','Forgent',3,165000,100000,'2026-12-24',[['院長が効果に納得と発言',8,'11/27 議事録'],['個人情報の扱いに懸念',-5,'11/27 議事録']],{next:'セキュリティ資料の送付',hearing:'2026-11-05',teian:'2026-11-27',apo:'セミナー(インバウンド)'});
D('d9','a9','Forgent',0,165000,100000,'2027-01-29',[['名刺交換から3日以内に返信',5,'メール']],{apo:'DXPO(オフライン)'});
D('d10','a10','WEB広告',1,350000,70000,'2027-01-20',[['予算感が未確認',-4,'議事録'],['次回日程が設定済み',3,'予定表']],{hearing:'2026-11-26',next:'12/9 提案'});
D('d11','a11','Forgent',4,495000,300000,'2026-12-09',[['代表が年内契約を希望',6,'12/1 議事録']],{next:'申込書の回収',hearing:'2026-10-30',teian:'2026-11-18',shiryo:'2026-11-18',ketsuron:'2026-12-09',apo:'紹介',shokai:true});
D('d12','a12','Quantee',1,98000,70000,'2027-01-12',[['「社内で検討」が2回続いた',-6,'議事録']],{hearing:'2026-11-24',apo:'テレアポ(アウトバウンド)'});
['b1','b3','b6','b9','b12','b15','b18','b20','b22','b24'].forEach((a,i)=>{const biz=BIZ[i%6],ph=[0,1,1,2,0,3,1,2,0,1][i],ms=[44000,66000,110000,165000,220000][i%5];
 D('e'+i,a,biz,ph,ms,Math.round(ms*.6/1000)*1000,addDays('2026-12-14',i*5),[pick(FAC.up),pick(FAC.dn)],{hearing:ph>0?addDays('2026-11-05',i*2):'',apo:i%3?pick(APO):'',next:i%2?'提案日程の調整':''});});
/* 受注済み（月次売上の元データ） */
ACCOUNTS.forEach((A,i)=>{const n=i<12?2:1;for(let k=0;k<n;k++){
 const biz=BIZ[(i+k*3)%6],ms=[55000,88000,110000,165000,198000,264000,330000][(i*3+k)%7],mg=Math.round(ms*(biz==='WEB広告'?.25:.62)/1000)*1000;
 const off=((i*2+k)*7)%23,n12=off>=13?12:24,shot=biz==='LP制作';
 const s0=addMonths('2025-01-01',off),s=i%6==5?addDays(s0,9):s0,end=addDays(addMonths(s0,n12),-1),nn=shot?3:n12;
 D('w'+i+'_'+k,A.id,biz,WON,ms,mg,addDays(s,-9),[],{ys:ms*nn,yg:mg*nn,method:shot?'一括':(i%8==3?'日割':'月割'),start:s,end,apo:pick(APO),hearing:addDays(s,-50),teian:addDays(s,-28),shiryo:addDays(s,-28),shot,keizoku:!shot,renew:String(k),type:k?'既存':'新規'});
 if(A.v.kaiyaku)DEALS[DEALS.length-1].v.kaiyaku=true;
}});
[['b2','MEO',66000,'料金が合わない。年明け以降に再検討したいとの発言','2026-06-12'],['b8','Forgent',165000,'担当者の異動で検討が止まった','2026-07-03'],['b13','WEB広告',300000,'他社に決定（契約は1年、2027年1月更新）','2026-01-20'],['b17','Quantee',98000,'予算が今期分で終了','2026-08-28']].forEach(([a,biz,ms,why,close],i)=>D('l'+i,a,biz,LOST,ms,Math.round(ms*.6),close,[],{lost:why,hearing:addDays(close,-40),teian:addDays(close,-20),apo:pick(APO),next:'—',shiryo:addDays(close,-20),ketsuron:close}));

/* 月次売上の自動計算（資料 2-4 の計算式） */
const monthsOf=(s,e)=>{const[a,b]=s.split('-').map(Number),[c,d]=e.split('-').map(Number);return (c-a)*12+d-b+1};
const daysOf=(s,e)=>Math.round((new Date(e+'T00:00:00')-new Date(s+'T00:00:00'))/864e5)+1;
function monthly(d){const v=d.v;if(d.phase!==WON||!v.method||!v.start||!v.end||!v.ys||v.end<v.start)return [];
 const n=monthsOf(v.start,v.end),dd=daysOf(v.start,v.end),out=[];let cum=0;
 const day=Math.round(v.ys/dd),dayG=Math.round((v.yg||0)/dd);
 for(let i=0;i<(v.method==='一括'?1:n);i++){const m=addMonths(v.start.slice(0,8)+'01',i),last=addDays(addMonths(m,1),-1);
  const s=i===0?v.start:m,e=(v.end<last)?v.end:last,k=daysOf(s,e);
  const sales=v.method==='一括'?+v.ys:v.method==='月割'?Math.round(v.ys/n):day*k;
  const gp=v.method==='一括'?+(v.yg||0):v.method==='月割'?Math.round((v.yg||0)/n):dayG*k;
  cum+=sales;out.push({deal:d.id,acc:d.acc,owner:d.owner,biz:v.biz,month:m.slice(0,7),sales,gp,s,e,cum});}
 return out;}
const allMonthly=()=>DEALS.flatMap(d=>d.v.kaiyaku?monthly(d).filter(r=>r.month<'2026-10'):monthly(d));
const aiPct=d=>d.phase===WON?100:d.phase===LOST?0:Math.max(3,Math.min(97,PHASES[d.phase].pct+d.facs.reduce((s,x)=>s+x[1],0)));

/* ---------- 入力の必須ルール（フェーズごと） ---------- */
const REQ=[[0,['apo','service','ms','close']],[1,['hearing','next','mg']],[2,['teian']],[3,['shiryo']],[4,['ketsuron']]];
const CAND={apo:['広告経由(インバウンド)','リード登録時の流入元'],hearing:['2026-11-26','Googleカレンダーの会議'],next:['12/10までに見積書を送付','11/26 議事録 18:42の発言'],teian:['2026-11-27','サイボウズの予定「提案」'],shiryo:['2026-11-30','送信済みメールの添付'],ketsuron:['2026-12-18','議事録「18日の役員会で決めます」'],ms:[110000,'見積書PDF'],mg:[66000,'料金表から計算'],service:[['MEO'],'議事録'],close:['2026-12-25','議事録']};
function missing(d){if(d.phase>=WON)return [];let r=[];REQ.forEach(([p,ks])=>{if(d.phase>=p)ks.forEach(k=>{const x=d.v[k];if(x===undefined||x===''||x===null)r.push(k)})});return r}
const hasCand=(d,k)=>{const n=[...(d.id+k)].reduce((s,c)=>s+c.charCodeAt(0),0);return n%4!==1};

/* ---------- 会議 ---------- */
const T=(who,t,s)=>({who,t,s});
let MEETINGS=[
 {id:'m1',date:'2026-12-01',time:'15:00',end:'15:52',title:'青嶺会 Forgent ご提案',acc:'a1',deal:'d1',owner:'u2',src:'Google',how:'Google Meet',status:'確認待ち',people:['本田 智（理事長）','倉田 実（事務長）','中村 葵'],
  summary:'受付の電話・問診転記に1日約3時間かかっており、年内に受付1名が退職予定。Forgentの常駐で予約電話の記録と問診転記の自動化を提案し、理事長から「1月から始めたい」と前向きな発言。月30万円前後の予算感。他社1社と比較中で、年内に決めたい意向。',
  decided:['対象は青嶺本院のみで開始する','初月は予約電話の記録と問診転記の2業務に絞る'],
  todos:[['見積と導入スケジュールを提出','中村 葵','2026-12-08'],['他院の導入例を1件共有','中村 葵','2026-12-03'],['電子カルテの仕様書を送付','倉田 実 様','2026-12-05']],
  talk:[38,62],q:7,coach:['料金の説明の前に効果の確認ができていました','比較先の会社名を聞けていません。次回「どの点を比べられていますか」と確認すると判断材料になります'],
  fields:[['説明（現状の課題）','受付2名で1日約3時間の転記作業。年内に1名退職予定',3,'desc'],['予算感','月30万円前後',6,null],['希望開始時期','2027年1月',8,null],['決裁者','本田 智 理事長（同席）',7,null],['競合','他社1社と比較中（社名は未確認）',9,null],['完了予定日','2026-12-25',10,'close','2026-12-25'],['次のステップ','12/8までに見積と導入スケジュールを提出',11,'next','12/8までに見積と導入スケジュールを提出'],['提案日','2026-12-01',0,'teian','2026-12-01']],
  suggest:{from:2,to:3,why:'理事長（決裁者）が「うちにとって価値がある」と発言。フェーズ「意思決定者に価値を認識」の条件に合います。'},
  script:[T('中村 葵','00:02','本日はForgentのご提案でお時間をいただきありがとうございます。録音と議事録の作成について、事前にご案内のとおり進めさせていただきます。'),T('本田 理事長','00:31','はい、大丈夫です。議事録もあとで共有してもらえると助かります。'),T('中村 葵','02:10','前回伺った受付の業務について、もう少し詳しく教えていただけますか。'),T('倉田 事務長','03:05','受付は2名で、電話予約の記録と問診票の転記だけで1日3時間くらいです。しかも1名が年内で退職することになりまして。'),T('中村 葵','08:40','その2つの業務は、AIで記録と転記まで自動にできます。実際の画面をご覧ください。'),T('倉田 事務長','15:22','これなら今の人数でも回せそうですね。'),T('本田 理事長','21:47','費用は月30万円前後で考えています。それくらいで収まりますか。'),T('本田 理事長','24:10','退職のタイミングを考えても、うちにとって価値があると思います。'),T('本田 理事長','26:33','できれば1月から始めたいですね。'),T('倉田 事務長','31:05','もう1社からも話を聞いていまして、比べたうえでという形になります。'),T('本田 理事長','33:40','クリスマスごろまでには決めたいです。'),T('中村 葵','40:12','承知しました。では12月8日までに、お見積と導入スケジュールをお送りします。'),T('倉田 事務長','41:30','カルテの仕様書はこちらからお送りしますね。')]},
 {id:'m2',date:'2026-12-02',time:'13:00',end:'14:00',title:'みなも住設 WEB広告 ご提案',acc:'a2',deal:'d2',owner:'u2',src:'サイボウズ',how:'Google Meet',status:'予定',people:['江口 湊（代表取締役）','瀬川 亮（営業部長）','中村 葵'],demo:1},
 {id:'m3',date:'2026-12-02',time:'10:00',end:'10:40',title:'ソラトモ台電力 最終調整',acc:'a11',deal:'d11',owner:'u1',src:'Google',how:'Zoom',status:'反映済み',people:['桐生 翼（代表取締役）','高橋 蓮']},
 {id:'m4',date:'2026-12-02',time:'16:30',end:'17:30',title:'カナデ路物流 初回訪問',acc:'a9',deal:'d9',owner:'u5',src:'サイボウズ',how:'訪問',status:'予定',people:['黒木 誠（総務部長）','小川 大地']},
 {id:'m5',date:'2026-12-01',time:'11:00',end:'11:45',title:'灯りやキッチン 定例',acc:'a5',deal:'d5',owner:'u5',src:'サイボウズ',how:'訪問',status:'要確認',people:['藤堂 海（代表取締役）','小川 大地'],why:'訪問の録音がありません。スマホの録音か、3つの質問への回答で議事録を作れます。'},
 {id:'m6',date:'2026-11-30',time:'14:00',end:'15:10',title:'ハルノ木不動産 条件調整',acc:'a7',deal:'d7',owner:'u3',src:'Google',how:'Google Meet',status:'反映済み',people:['堀内 環（代表取締役）','野崎 司（マーケティング部長）','佐々木 悠斗']},
 {id:'m7',date:'2026-11-28',time:'17:00',end:'17:35',title:'そよぎ歯科 MEO ご提案',acc:'a3',deal:'d3',owner:'u3',src:'サイボウズ',how:'来社',status:'反映済み',people:['水島 香（院長）','佐々木 悠斗']},
 {id:'m8',date:'2026-11-27',time:'13:30',end:'14:20',title:'つむぎ野美容クリニック 提案',acc:'a8',deal:'d8',owner:'u4',src:'Google',how:'Google Meet',status:'反映済み',people:['椎名 玲（院長）','有馬 凛（事務長）','森 美咲']},
 {id:'m9',date:'2026-11-26',time:'10:00',end:'10:30',title:'オリエ庵食品 ヒアリング',acc:'a10',deal:'d10',owner:'u6',src:'Google',how:'電話',status:'反映済み',people:['白石 望（経営企画室長）','石井 玲奈']},
 {id:'m10',date:'2026-12-03',time:'11:00',end:'12:00',title:'ノースリーフ工房 契約確認',acc:'a4',deal:'d4',owner:'u4',src:'Google',how:'Google Meet',status:'予定',people:['大谷 圭（執行役員）','森 美咲']},
 {id:'m11',date:'2026-11-25',time:'15:00',end:'15:40',title:'ひなた台税理士法人 LP打合せ',acc:'a6',deal:'d6',owner:'u6',src:'サイボウズ',how:'Google Meet',status:'要確認',people:['宮下 純（代表社員）','石井 玲奈'],why:'相手先が録音を希望されませんでした。メモの貼り付けか、3つの質問への回答で議事録を作れます。'},
];
/* ---------- 承認センター ---------- */
let APPROVALS=[
 {id:'p1',kind:'mail',acc:'a1',deal:'d1',owner:'u2',title:'御礼と議事録・事例資料の送付',from:'12/1 青嶺会 ご提案の議事録',to:'本田 智 様',mailto:'c1@example.com',subject:'【御礼】Forgentご提案のお打ち合わせにつきまして',files:['議事録_青嶺会様_1201.pdf','Forgent_クリニック導入例.pdf'],why:['議事録で「他院の導入例を1件共有」と約束','送付期限 12/3'],
  body:'本田様\n\n昨日はお忙しい中、Forgentのご提案にお時間をいただき、ありがとうございました。\n\n受付の電話記録と問診票の転記に1日約3時間かかっていること、年内に1名の方が退職されるご予定であることを伺い、まずはこの2つの業務から自動化を始める形がよいと考えております。\n\nお約束しておりました議事録と、クリニック様での導入例を添付いたします。\nお見積と導入スケジュールは、12月8日までにお送りいたします。\n\nなお、倉田様より電子カルテの仕様書をいただけるとのことでしたので、お手すきの際にご共有いただけますと幸いです。\n\n引き続きどうぞよろしくお願いいたします。\n\n中村 葵'},
 {id:'p2',kind:'phase',acc:'a1',deal:'d1',owner:'u2',title:'フェーズを「意思決定者に価値を認識」へ',from:'12/1 青嶺会 ご提案の議事録',to2:3,why:['理事長「うちにとって価値があると思います」（24:10）','希望開始時期が1月と明確（26:33）']},
 {id:'p3',kind:'mail',acc:'a8',deal:'d8',owner:'u4',title:'セキュリティ資料の送付',from:'11/27 つむぎ野美容クリニック 提案の議事録',to:'有馬 凛 様',mailto:'c8@example.com',subject:'個人情報の取り扱いについてのご説明資料',files:['個人情報の取り扱い説明.pdf'],why:['議事録で個人情報の扱いに質問あり','5日間送付がない'],
  body:'有馬様\n\n先日はお時間をいただき、ありがとうございました。\n\nご質問をいただきました個人情報の取り扱いについて、保存場所・閲覧できる人・削除の手順をまとめた資料をお送りいたします。\n\nご不明な点がございましたら、15分ほどのオンラインでのご説明も可能です。ご都合のよい日時をお知らせください。\n\nどうぞよろしくお願いいたします。\n\n森 美咲'},
 {id:'p4',kind:'mail',acc:'a3',deal:'d3',owner:'u3',title:'申込書のご案内',from:'11/28 そよぎ歯科 ご提案の議事録',to:'水島 香 様',mailto:'c3@example.com',subject:'MEOお申し込みのご案内',files:['MEO申込書_そよぎ歯科様.pdf'],why:['院長から開始時期の質問','申込書は取引先情報から自動で作成済み'],
  body:'水島様\n\n先日はご来社いただき、ありがとうございました。\n\nお申し込みに必要な書類を添付いたします。会社名・ご住所は入力済みですので、内容をご確認のうえご署名をお願いいたします。\n\n12月11日までにご返送いただけますと、1月初めからの開始が可能です。\n\nどうぞよろしくお願いいたします。\n\n佐々木 悠斗'},
 {id:'p5',kind:'mail',acc:'a5',deal:'d5',owner:'u5',title:'9日間やり取りがない商談への確認',from:'メールの動きの確認',to:'藤堂 海 様',mailto:'c5@example.com',subject:'先日のご案内につきまして',files:[],why:['最後の返信から9日','AI確度が 30% → 13% に低下'],
  body:'藤堂様\n\nいつもお世話になっております。\n先日ご案内した店舗ごとの地図対策について、その後いかがでしょうか。\n\n年末は来店のお客様が増える時期ですので、まずは1店舗だけ現状を無料でお調べすることもできます。\n\nご希望でしたら、店舗名だけご返信ください。\n\n小川 大地'},
 {id:'p6',kind:'renew',acc:'a7',deal:'d7',owner:'u3',title:'値引き相談への返答案',from:'11/30 ハルノ木不動産 条件調整の議事録',to:'堀内 環 様',mailto:'c107@example.com',subject:'手数料のご相談につきまして',files:['ご提案書_条件整理.pdf'],why:['競合の値下げ提案に言及','過去の類似商談では、値引きより運用範囲の提示で受注'],
  body:'堀内様\n\n先日はお時間をいただき、ありがとうございました。\n\n手数料のご相談について、料率は変えずに、月1回のLP改善提案と週次レポートを含める形でいかがでしょうか。\n比較されている内容との違いを1枚にまとめて添付しております。\n\n12月10日のご判断までに、ご不明点があればいつでもお知らせください。\n\n佐々木 悠斗'},
 {id:'p7',kind:'phase',acc:'a11',deal:'d11',owner:'u1',title:'フェーズを「申込書受け入れ」へ',from:'12/2 届いたメールの添付（署名済み申込書）',to2:5,why:['申込書PDFの署名を確認','開始日・終了日・年間売上を申込書から読み取り済み'],set:{method:'月割',start:'2026-12-15',end:'2027-11-30',ys:5940000,yg:3600000}},
 {id:'p8',kind:'card',acc:'a9',deal:'d9',owner:'u5',title:'名刺から取引先責任者を追加',from:'12/1 スマホで撮影した名刺',why:['カナデ路物流に同姓の登録なし','役職：情報システム課長'],person:{name:'三好 樹',title:'情報システム課長'}},
 {id:'p9',kind:'revive',acc:'b13',deal:'l2',owner:'u1',title:'失注商談の再提案（他社契約の更新時期）',from:'失注理由の見直し',to:'ご担当者 様',mailto:'cb13@example.com',subject:'広告運用のご契約更新の時期に合わせたご案内',files:['広告アカウント無料診断のご案内.pdf'],why:['失注理由に「契約は1年、2027年1月更新」','更新の1か月前になりました'],
  body:'ご担当者様\n\n以前、WEB広告の件でお話しさせていただいた高橋です。\n\n来月がご契約の更新時期と伺っておりましたので、ご連絡いたしました。\n現在の広告アカウントを無料で診断し、改善できる点をまとめてお渡しできます。\n\nご興味がございましたら、ご都合のよい日時をお知らせください。\n\n高橋 蓮'},
];
const KIND={mail:['mail','メール送付'],phase:['flag','フェーズ変更'],renew:['mail','メール送付'],card:['id-card','名刺登録'],revive:['rotate-ccw','失注の再提案']};

/* ---------- AIエージェント ---------- */
let AGENTS=[
 {id:'g1',icon:'video',name:'会議の検知と議事録',desc:'Googleカレンダーとサイボウズの予定を5分ごとに確認。Meet・Zoomは自動で参加し、訪問・来社はスマホの録音を促して、漏れなく議事録にする。',level:2,count:86,group:'商談',last:'10:41 ソラトモ台電力の議事録を作成'},
 {id:'g2',icon:'pencil',name:'商談への自動入力',desc:'議事録・メール・添付ファイルから、商談と取引先の項目を埋める。根拠の発言を必ず残す。',level:2,count:1284,group:'商談',last:'10:43 ソラトモ台電力の6項目を入力'},
 {id:'g3',icon:'target',name:'確度の判定',desc:'発言・決裁者の同席・返信の速さ・沈黙日数から、商談ごとの確度を毎回計算し直す。',level:2,count:214,group:'商談',last:'10:43 ソラトモ台電力 96%'},
 {id:'g4',icon:'mail',name:'商談後メールの作成',desc:'御礼・資料送付・見積・申込書の案内を、議事録の約束から下書きする。送るのは営業が承認してから。',level:1,count:63,group:'商談',last:'10:44 1件を下書き'},
 {id:'g5',icon:'shield-check',name:'入力漏れの見張り',desc:'フェーズごとに必要な項目が空いていないかを確認。AIが埋められないものだけ、担当者に1問で聞く。',level:2,count:97,group:'商談',last:'09:00 17項目を確認'},
 {id:'g6',icon:'headphones',name:'商談前の準備メモ',desc:'会議の30分前に、前回の宿題・相手の役職・次に聞くべきことをまとめて届ける。',level:2,count:41,group:'商談',last:'12:30 みなも住設の準備メモを送付予定'},
 {id:'g7',icon:'rotate-ccw',name:'失注の掘り起こし',desc:'失注理由に書かれた時期（予算・契約更新・異動）が来たら、再提案の文面まで用意する。',level:1,count:4,group:'受注を増やす',last:'08:00 1件を提案'},
 {id:'g8',icon:'calendar-check',name:'契約更新・解約の予兆',desc:'サービス終了の60日前から更新案内を用意。返信の減少や不満の発言があれば知らせる。',level:1,count:9,group:'受注を増やす',last:'08:00 3件の更新案内を準備'},
 {id:'g9',icon:'trending-up',name:'追加提案の発見',desc:'議事録に出た困りごとと、まだ契約していないサービスを照らし合わせて提案先を挙げる。',level:0,count:11,group:'受注を増やす',last:'昨日 2件を提案'},
 {id:'g10',icon:'mouse-pointer-click',name:'反応した見込み客の引き渡し',desc:'メールのリンクを押した人を、会社情報と話す内容を添えて担当営業に渡す。',level:2,count:18,group:'受注を増やす',last:'09:12 2名を割り当て'},
 {id:'g11',icon:'gift',name:'季節のあいさつ',desc:'年賀状・お中元・異動のあいさつの時期に、送り先の選定から文面・宛名まで作る。',level:1,count:1,group:'関係づくり',last:'12/1 年賀状リストを作成'},
 {id:'g12',icon:'id-card',name:'名刺の取込',desc:'名刺を撮ると、重複を確認して取引先と責任者を登録する。',level:1,count:12,group:'関係づくり',last:'昨日 1枚を読み取り'},
 {id:'g13',icon:'file-text',name:'引継ぎ書の作成',desc:'担当変更のとき、経緯・約束・注意点を1枚にまとめる。',level:1,count:2,group:'関係づくり',last:'11/28 1件を作成'},
 {id:'g14',icon:'chart-column',name:'着地予測と週報',desc:'確度から今月の着地を予測し、毎週月曜に週報をチャットへ送る。',level:2,count:4,group:'管理',last:'11/30 週報を送信'},
];
const LEVELS=['提案のみ','承認後に実行','自動で実行'];

/* ---------- MA・リード・その他 ---------- */
let CAMPAIGNS=[
 {id:'k1',name:'Forgent案内 Ver02（新規リード）',folder:'Forgent',list:'【SCリスト】202609',date:'2026-09-17',sent:3400,deliv:3212,soft:16,hard:172,open:182,click:7,stop:28},
 {id:'k2',name:'セミナー共催のご案内',folder:'セミナー',list:'【2510〜2603】共催',date:'2026-11-22',sent:2000,deliv:1954,soft:12,hard:34,open:391,click:52,stop:9},
 {id:'k3',name:'QuanteeAD 無料トライアル',folder:'QuanteeAD',list:'QuanteeAD新規リード',date:'2026-11-18',sent:160,deliv:157,soft:1,hard:2,open:44,click:11,stop:1},
 {id:'k4',name:'MEO 年末の営業時間の更新案内',folder:'MEO運用',list:'MEO契約中',date:'2026-11-28',sent:240,deliv:239,soft:1,hard:0,open:148,click:36,stop:0},
];
let LISTS=[{name:'【SCリスト】202609',n:3400,src:'CSV取込'},{name:'【2510〜2603】共催',n:2000,src:'CSV取込'},{name:'QuanteeAD新規リード',n:160,src:'フォーム'},{name:'MEO契約中',n:240,src:'絞り込みから作成'},{name:'【新規｜リンククリック】Forgentメール',n:7,src:'段階配信から自動追加'}];
let LEADS=[];
for(let i=0;i<36;i++){LEADS.push({id:'ld'+i,co:'株式会社'+pick(NA)+pick(['産業','サービス','企画','製作所','商事']),name:pick(LN)+' '+pick(FN),title:pick(['代表取締役','総務部長','マーケティング担当','店長','院長']),mail:`lead${i}@example.com`,list:[LISTS[0].name,LISTS[1].name,LISTS[2].name][i%3],route:pick(['セミナー(インバウンド)','広告経由(インバウンド)','メール送付(アウトバウンド)']),date:addDays('2026-11-30',-i*2),owner:i%4?null:pick(USERS.slice(0,6)).id,score:[92,88,81,74][i]||Math.round(rnd()*70),click:i<4});}
LEADS.sort((a,b)=>b.score-a.score);
let HISTORY=[
 {t:'12/02 10:43',who:'AI',obj:'商談 ソラトモ台電力 Forgent',fld:'結論日',a:'（空欄）',b:'2026-12-09',src:'12/2 議事録'},
 {t:'12/02 10:43',who:'AI',obj:'商談 ソラトモ台電力 Forgent',fld:'次のステップ',a:'最終条件の確認',b:'申込書の回収',src:'12/2 議事録'},
 {t:'12/01 16:02',who:'AI',obj:'商談 青嶺会 Forgent',fld:'説明',a:'（空欄）',b:'予約電話・問診の転記に1日約3時間…',src:'12/1 議事録'},
 {t:'12/01 16:02',who:'AI',obj:'商談 青嶺会 Forgent',fld:'提案日',a:'（空欄）',b:'2026-12-01',src:'12/1 議事録'},
 {t:'12/01 09:20',who:'石井 玲奈',obj:'商談 オリエ庵食品 WEB広告',fld:'月額売上(税込)',a:'300,000',b:'350,000',src:'手入力'},
];
let FEED=[
 ['10:44','mail','ソラトモ台電力の申込書受領の御礼を下書きしました','#/approvals'],
 ['10:43','pencil','ソラトモ台電力の商談に6項目を入力しました','#/deals/d11'],
 ['10:41','video','Zoom「ソラトモ台電力 最終調整」の議事録を作成しました','#/meetings/m3'],
 ['09:12','mouse-pointer-click','メールのリンクを押した2名を担当に割り当てました','#/leads'],
 ['09:00','shield-check','商談の入力漏れを確認し、担当者への質問を用意しました','#/quality'],
 ['08:00','rotate-ccw','契約更新が近い失注先1件の再提案を用意しました','#/approvals'],
 ['昨日','gift','年賀状の送り先リストと文面を作成しました','#/greetings'],
];
