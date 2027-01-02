// 公開用サイトの書き出し： BASE_URL=https://ドメイン node static.js  → docs/
const fs=require('fs'),path=require('path');
const C=JSON.parse(fs.readFileSync('config.json','utf8')), BASE=(process.env.BASE_URL||C.url).replace(/\/$/,'');
const P=JSON.parse(fs.readFileSync('photos.json','utf8'));
let H=fs.readFileSync('index.html','utf8');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'), yen=n=>n.toLocaleString('ja-JP')+'円';
const swap=(s,a,b)=>{if(!s.includes(a))throw Error('見つからない: '+a.slice(0,60));return s.split(a).join(b)};
const lit=n=>{const i=H.indexOf(`const ${n}=[`),j=H.indexOf('\n];',i);if(i<0||j<0)throw Error(n);return Function('return '+H.slice(i+`const ${n}=`.length,j+2))()};
const cats0=lit('cats'),cats=cats0.filter(c=>!c.hide),items=lit('items').filter(i=>cats.some(c=>c.id===i.c)),KIND={live:'ライブ',artist:'アーティスト写真/ジャケット写真',portrait:'ポートレート'};
for(const c of cats0)if(c.hide)H=H.split('\n').filter(l=>!l.startsWith(` {id:'${c.id}',`)&&!l.startsWith(` {c:'${c.id}',`)).join('\n');   // 非表示の種類は公開ページに残さない
for(const w of P.works)if(!KIND[w.c])throw Error('写真の種類が違います: '+w.src);

// ---- ページ一覧（キーは index.html の #名前） ----
const from=c=>yen(Math.min(...items.filter(i=>i.c===c).map(i=>i.p)));
const N='こうへい';
const PG={
 works:{u:'/',t:`${N} | ライブ撮影・アーティスト写真のカメラマン（東京・神奈川）`,d:'東京・神奈川で活動するカメラマン、こうへい（_Koo_photo_）のポートフォリオ。バンドのライブ撮影（写真・映像）、アーティスト写真、ジャケット写真など。料金の概算と空き状況をサイトで確認できます。'},
 'gallery-live':{u:'/gallery/',n:'ギャラリー（ライブ）',t:`ライブ写真のギャラリー | ${N}`,d:'こうへいが撮影したバンドのライブ写真の作品一覧。'},
 'gallery-artist':{u:'/gallery/artist/',n:'ギャラリー（アーティスト写真/ジャケット写真）',t:`アーティスト写真（アー写）・ジャケット写真のギャラリー | ${N}`,d:'こうへいが撮影したバンドのアーティスト写真、ジャケット写真の作品一覧。'},
 'gallery-portrait':{u:'/gallery/portrait/',n:'ギャラリー（ポートレート）',t:`ポートレート写真のギャラリー | ${N}`,d:'こうへいが撮影したポートレート写真の作品一覧。'},
 'price-live':{u:'/price/',n:'ライブ撮影の料金',t:`ライブ撮影の料金 ${from('live')}〜 | ${N}`,d:`バンドのライブ撮影は30分以内${from('live')}〜、45分以内11,000円〜、60分以内16,500円〜、イベント通し・ワンマン22,000円〜（税込、交通費別）。写真は当日〜1日後に納品。東京・神奈川。`},
 'price-portrait':{u:'/price/portrait/',n:'プロフィール・ポートレート撮影の料金',t:`プロフィール・ポートレート撮影の料金 ${from('portrait')}〜 | ${N}`,d:`プロフィール写真・ポートレートの撮影は、40カット（撮影時間1時間）${from('portrait')}〜、80カット（2時間）18,000円〜（税込、交通費別）。納期は1週間程度です。`},
 'price-artist':{u:'/price/artist/',n:'アーティスト写真/ジャケット写真の料金',t:`アーティスト写真（アー写）・ジャケット写真撮影の料金 ${from('artist')}〜 | ${N}`,d:`アーティスト写真・ジャケット写真の撮影は、1〜1.5時間、30枚以上の納品で${from('artist')}〜（税込、交通費別）。納期は1週間程度です。`},
 'price-movie':{u:'/price/movie/',n:'動画撮影・編集の料金',t:`MV・ショート動画の撮影と編集の料金 | ${N}`,d:'SNS縦動画（ショート動画）の撮影33,000円〜、MV撮影55,000円〜（税込、交通費別）。'},
 'price-edit':{u:'/price/edit/',n:'YouTube動画の編集の料金',t:`YouTube動画の編集の料金 ${from('edit')}〜 | ${N}`,d:`YouTube動画の編集は1分尺${from('edit')}〜。カット、テロップ、SE、BGMなど。納期は3〜7日です。`},
 delivery:{u:'/info/',n:'ご案内',t:`ご依頼の流れ・よくある質問 | ${N}`,d:'撮影のご依頼の流れ、ライブ写真・映像の納期、納品方法、キャンセル料、写真の使用、データの保存期間、よくある質問について。'},
 contact:{u:'/contact/',n:'ご相談・お問い合わせ',t:`ご相談・お問い合わせ・空き状況 | ${N}`,d:'撮影のご相談・お問い合わせ。空き状況カレンダーから希望日を選び、メールかInstagram・XのDMで送れます。'}
};
for(const c of cats0)if(c.hide)delete PG['price-'+c.id];
for(const c of cats){const lo=items.filter(i=>i.c===c.id);for(const m of (PG['price-'+c.id].d.match(/[\d,]+円/g)||[]))if(!lo.some(i=>yen(i.p)===m))throw Error(`説明文の料金 ${m} が料金表と違います（${c.id}）`)}
const url=u=>BASE+u, U=k=>PG[k].u;

// ---- 動きの部分を、#名前 からURLでの切り替えに直す ----
const map=JSON.stringify(Object.fromEntries(Object.entries(PG).map(([k,p])=>[k,p.u]))), titles=JSON.stringify(Object.fromEntries(Object.values(PG).map(p=>[p.u,p.t])));
H=swap(H,"const viewNow=()=>VIEWS[location.hash.slice(1)]||VIEWS.works;",`const PATHS=${map}, TITLES=${titles};
const byPath=()=>Object.keys(PATHS).find(k=>PATHS[k]===location.pathname.replace(/index\\.html$/,'').replace(/\\/?$/,'/'));
const viewNow=()=>VIEWS[location.hash.slice(1)]||VIEWS[byPath()]||VIEWS.works;`);
H=swap(H,"a.hash===`#${p}-${b}`","a.getAttribute('href')===PATHS[`${p}-${b}`]");
H=swap(H,'href="#price-${c.id}"',"href=\"${PATHS['price-'+c.id]}\"");
{const i=H.indexOf("document.addEventListener('click',e=>{const a=e.target.closest('a[href^=\"#\"]')"),j=H.indexOf('\n',i);if(i<0)throw Error('click');
H=H.slice(0,i)+`document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="/"]');if(!a||!TITLES[new URL(a.href).pathname]||a.target||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();if(a.href!==location.href)history.pushState(null,'',a.href);document.title=TITLES[location.pathname]||document.title;go()});
addEventListener('popstate',()=>{document.title=TITLES[location.pathname]||document.title;go()});`+H.slice(j)}
H=H.replace(/<a href="#edit">.*?<\/a><a href="#photos">.*?<\/a>/,'<a href="/en/" lang="en" hreflang="en">English</a>');
H=swap(H,'</nav>\n <div class="sns">','<a href="/en/" lang="en" hreflang="en">English</a></nav>\n <div class="sns">');
H=H.replace(/href="#([\w-]+)"/g,(m,k)=>{if(!PG[k])throw Error('リンク先なし: '+m);return `href="${U(k)}"`});

// ---- 最初から文章と写真が入ったHTMLにする（JavaScriptを動かさない検索・AIにも読めるように） ----
const r=p=>+p.r||1.5, img=(p,i)=>`<img src="${p.src}" alt="${esc([p.cap,p.alt].filter(Boolean).join('：'))}" style="aspect-ratio:${r(p)}"${i>5?' loading="lazy"':''}>`;
const wall=l=>{const c=[0,1,2].map(()=>({h:0,s:''}));l.forEach((w,i)=>{const t=c.reduce((a,b)=>b.h<a.h-.01?b:a);t.h+=1/r(w);t.s+=`<button type="button" aria-label="${esc(w.cap||'写真')}を拡大">${img(w,i)}</button>`});return c.map(x=>`<div>${x.s}</div>`).join('')};
const rows=c=>items.filter(i=>i.c===c).map(i=>`<div class="m"><label><span></span><span><span class="nm">${i.n}</span><small>${i.d}</small></span><span class="yen">${yen(i.p)}〜${i.tax?`<small>${i.tax}</small>`:''}</span></label></div>`).join('');
const fill=(s,id,html)=>{const re=new RegExp(`(<(\\w+)[^>]*id="${id}"[^>]*>)(</\\2>)`);if(!re.test(s))throw Error('埋め込み先なし: '+id);return s.replace(re,(m,a,t,z)=>a+html+z)};
const setImg=(s,id,p)=>swap(s,`<img id="${id}" alt="">`,`<img id="${id}" src="${p.src}" alt="${esc(p.alt||p.cap)}" style="aspect-ratio:${r(p)}">`);
const parts={};
H=H.replace(/<section[^>]*data-p="(\w+)"[\s\S]*?<\/section>/g,(m,p)=>{parts[p]=m;return `<!--S:${p}-->`});
parts.works=setImg(fill(fill(parts.works,'gal',wall(P.works)),'slides',P.works.filter(w=>w.s).map(w=>`<button type="button" aria-label="${esc(w.cap||'写真')}を拡大">${img(w,0)}</button>`).join('')),'meImg',P.me);
parts.works=fill(parts.works,'meCap',P.me.cap?'photo by '+esc(P.me.cap):'');
const tabs=cats.map(c=>`<a href="${U('price-'+c.id)}">${c.n}</a>`).join('');
const body=(k)=>{
 const [p,b]=k.split('-');let s=parts[p==='works'?'works':p];
 if(p==='gallery')s=fill(s,'gal2',wall(P.works.filter(w=>w.c===b))),s=s.replace(/data-g="(\w+)"/g,(m,g)=>g===b?m:m+' hidden');
 if(p==='price'){const c=cats.find(x=>x.id===b),i=P.price[b];s=fill(fill(fill(fill(setImg(s,'pImg',i),'ptabs',tabs),'pName',c.n),'menu',rows(b)),'pNote',esc(c.note));s=fill(s,'pCap',esc(i.cap));if(b==='live')s=s.replace(/(id="lt"[^>]*) hidden>/,'$1>');const V=b==='movie'&&P.videos||[];if(V.length)s=swap(swap(fill(s,'vids',V.map(v=>`<div><a class="vid${v.v?' v':''}" data-v="${v.id}" href="https://${v.v?'www.youtube.com/shorts/':'youtu.be/'}${v.id}" target="_blank" rel="noopener" aria-label="${esc(v.cap||'動画')}を再生"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""></a>${v.cap?`<p class="small">${esc(v.cap)}</p>`:''}</div>`).join('')),'id="vids" hidden','id="vids"'),'id="pPic"','id="pPic" hidden')}
 if(p==='gallery'||p==='price')s=s.replace(/<h2>(.*?)<\/h2>/,`<h1>${p==='gallery'?`ギャラリー<span class="vh">：${KIND[b]}</span>`:`料金<span class="vh">：${cats.find(x=>x.id===b).n}</span>`}</h1>`);
 if(p==='delivery'||p==='contact')s=s.replace(/<h2>(.*?)<\/h2>/,'<h1>$1</h1>');
 return s};

// ---- 構造化データ ----
const same=['https://www.instagram.com/_koo_photo_','https://x.com/_koo_photo_'], ID=BASE+'/#person', SV=BASE+'/#service';
const person={'@type':'Person','@id':ID,name:N,alternateName:'_Koo_photo_',jobTitle:'カメラマン',description:'バンドのライブ撮影（写真・映像）、アーティスト写真、ジャケット写真などを手がけるカメラマン。',url:BASE+'/',image:url('/'+P.me.src),sameAs:same,knowsAbout:['ライブ撮影','アーティスト写真','ポートレート','MV撮影','動画編集']};
const service={'@type':'ProfessionalService','@id':SV,name:'_Koo_photo_',url:BASE+'/',image:url('/og.jpg'),founder:{'@id':ID},areaServed:['東京都','神奈川県'],email:'koo.photo.0116@gmail.com',priceRange:`${yen(Math.min(...items.map(i=>i.p)))}〜`,sameAs:same};
const offers=c=>({'@type':'Service',name:cats.find(x=>x.id===c).n,provider:{'@id':SV},areaServed:['東京都','神奈川県'],offers:items.filter(i=>i.c===c).map(i=>({'@type':'Offer',name:i.n,description:i.d,priceCurrency:'JPY',priceSpecification:{'@type':'PriceSpecification',minPrice:i.p,priceCurrency:'JPY'}}))});
const photo=w=>({'@type':'ImageObject',contentUrl:url('/'+w.src),caption:w.cap,creator:{'@id':ID},creditText:N});
const ld=k=>{const [p,b]=k.split('-'),g=[];
 if(k==='works')g.push({'@type':'WebSite',url:BASE+'/',name:N,alternateName:'_Koo_photo_',inLanguage:'ja',publisher:{'@id':ID}});
 g.push(person,service);
 if(p==='gallery')g.push({'@type':'ImageGallery',name:PG[k].n,url:url(U(k)),image:P.works.filter(w=>w.c===b).map(photo)});
 if(p==='price')g.push(offers(b));
 if(p==='delivery')g.push({'@type':'FAQPage',mainEntity:[...parts.delivery.split('class="faq"')[1].matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/g)].map(m=>({'@type':'Question',name:m[1],acceptedAnswer:{'@type':'Answer',text:m[2].replace(/<[^>]+>/g,'')}}))});
 if(k!=='works')g.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'ホーム',item:BASE+'/'},{'@type':'ListItem',position:2,name:PG[k].n,item:url(U(k))}]});
 return JSON.stringify({'@context':'https://schema.org','@graph':g}).replace(/</g,'\\u003c')};

// ---- アクセス解析（config.json の ga4 に測定IDを入れると有効になる） ----
const ga=C.ga4?`<script async src="https://www.googletagmanager.com/gtag/js?id=${C.ga4}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${C.ga4}');
/* どこまで進んだか：見積もりを選んだ / 文面を作った / 送るボタンを押した。入力した内容は送らない */
document.addEventListener('change',e=>{if(e.target.matches('#menu input')&&e.target.checked)gtag('event','select_menu',{menu:e.target.dataset.id})});
document.addEventListener('submit',e=>{setTimeout(()=>{const s=document.getElementById('sent');if(s&&!s.hidden)gtag('event','make_message')},0)});
document.addEventListener('click',e=>{const a=e.target.closest('#gm,#ml,#copy,#ig,#tw');if(a)gtag('event','generate_lead',{method:{gm:'gmail',ml:'mail',copy:'copy',ig:'instagram',tw:'x'}[a.id]})});</script>`:'';
if(C.ga4)parts.delivery=parts.delivery.replace('  </dl>','   <div><dt>アクセス解析</dt><dd>サイトの改善のため、Googleアナリティクスを使っています。Cookieを使って、見られたページや使われた機能などの情報がGoogleに送信されます。フォームに入力した内容は送信しません。詳しくは<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Googleの説明</a>をご覧ください。</dd></div>\n  </dl>');

// ---- 書き出し ----
const out=process.env.OUT_DIR||'docs';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
for(const v of P.videos||[])if(!/^[\w-]{11}$/.test(v.id))throw Error('動画IDが違います');
const w=(f,s)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
const used=new Set([P.me,...Object.values(P.price),...P.works].map(p=>p.src));
fs.mkdirSync(out+'/img');for(const s of used)fs.copyFileSync(s,path.join(out,s));fs.copyFileSync('og.jpg',out+'/og.jpg');fs.copyFileSync('photos.json',out+'/photos.json');fs.copyFileSync('fare.json',out+'/fare.json');fs.copyFileSync('schedule.json',out+'/schedule.json');
// 表示中以外のページは共通ファイルから足す（移動してもメニューや日付の選択が消えない）
const pagesJs=`{const S=${JSON.stringify(parts).replace(/</g,'\\u003c')};const n=document.currentScript;for(const k in S)if(!document.querySelector('section[data-p='+k+']'))n.insertAdjacentHTML('beforebegin',S[k])}`;
// 古いブラウザキャッシュと混ざらないように、中身が変わるとURLも変える
const PV=require('crypto').createHash('sha1').update(pagesJs).digest('hex').slice(0,8);w('pages.js',pagesJs);
const ALT=`<link rel="alternate" hreflang="ja" href="${url('/')}"><link rel="alternate" hreflang="en" href="${url('/en/')}">`;
const page=(k,o={})=>{
 const g=PG[k],[p]=k.split('-');let s=H;
 s=s.replace(/<title>[\s\S]*?<meta name="description"[^>]*>/,()=>`<base href="/">
<title>${esc(o.t||g.t)}</title>
<meta name="description" content="${esc(g.d)}">
${o.no?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url(g.u)}">${k==='works'?ALT:''}`}
${C.gsc?`<meta name="google-site-verification" content="${esc(C.gsc)}">\n`:''}<meta property="og:type" content="website"><meta property="og:site_name" content="${N}"><meta property="og:locale" content="ja_JP">
<meta property="og:title" content="${esc(g.t)}"><meta property="og:description" content="${esc(g.d)}"><meta property="og:url" content="${url(g.u)}"><meta property="og:image" content="${url('/og.jpg')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script type="application/ld+json">${ld(k)}</script>
${ga}`);
 s=s.replace('</head>','<style>.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>\n</head>');
 s=s.replace('<body data-p="works">',`<body data-p="${p}">`);
 let put=false;s=s.replace(/<!--S:(\w+)-->/g,(m,q)=>{if(q===p){put=true;return body(k)}return ''});if(!put)throw Error('section '+p);
 s=s.replace('<footer>','<script src="/pages.js?v='+PV+'"></script>\n<footer>');
 return s};
for(const k in PG)w(PG[k].u.slice(1)+'index.html',page(k));
w('en/index.html',require('./en.js')({H,C,P,items,url,esc,ALT,ga,img,wall}));
w('404.html',page('works',{t:`ページが見つかりません | ${N}`,no:1}));
w('favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#222"/><circle cx="32" cy="32" r="17" fill="none" stroke="#fff" stroke-width="5"/><circle cx="32" cy="32" r="6" fill="#fff"/></svg>');
const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});
const imgs=k=>k==='works'?P.works:k.startsWith('gallery-')?P.works.filter(x=>x.c===k.slice(8)):[];
w('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${Object.keys(PG).map(k=>`<url><loc>${url(U(k))}</loc><lastmod>${day}</lastmod>${imgs(k).map(i=>`<image:image><image:loc>${url('/'+i.src)}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n<url><loc>${url('/en/')}</loc><lastmod>${day}</lastmod></url>\n</urlset>\n`);
w('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
w('llms.txt',`# ${N}（_Koo_photo_）\n\n> ${PG.works.d}\n\n## 料金\n${cats.map(c=>`### ${c.n}\n${items.filter(i=>i.c===c.id).map(i=>`- ${i.n}：${yen(i.p)}〜${i.tax?`（${i.tax}）`:''} ${i.d}`).join('\n')}${c.note?`\n- ${c.note}`:''}`).join('\n\n')}\n\n## オプション\n- ライブ撮影は「写真のみ」「映像のみ」「写真と映像」から選べる。30・45・60分以内はどれも同じ料金。写真と映像の納品枚数は、割合により変動。イベント通し・ワンマンは、映像のみ、または写真と映像の場合33,000円〜\n- ダイジェスト作成：30・45・60分以内は＋5,500円、イベント通し・ワンマンは＋11,000円\n- ライブ撮影の即納：追加料金なし\n- プロフィール・ポートレート撮影、アーティスト写真/ジャケット写真の撮影時間の延長：30分ごとに＋2,500円\n- プロフィール・ポートレート撮影のカット数の追加：10カットごとに＋1,500円（40カットは＋20カットまで、80カットは＋40カットまで）\n- 深夜帯（23:00〜5:00）の撮影：交通費を除いた料金が×1.5\n\n## 交通費\n電車での往復分。1,000円以下は1,000円、それ以上は500円単位で切り上げ。料金のページで会場の最寄駅を入れると目安がわかります。\n\n## ページ\n${Object.keys(PG).map(k=>`- [${PG[k].n||'ホーム'}](${url(U(k))}): ${PG[k].d}`).join('\n')}\n- [English](${url('/en/')}): Rates and booking information in English\n\n## 連絡先\n- Instagram・X：@_koo_photo_\n- メール：koo.photo.0116@gmail.com\n`);
w('.nojekyll','');if(C.cname!==false)w('CNAME',new URL(BASE).hostname+'\n');
console.log(`${Object.keys(PG).length}ページを書き出しました → ${out}/ （${BASE}、GA4: ${C.ga4||'未設定'}）`);
