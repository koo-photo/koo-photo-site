// 英語の案内ページ（/en/）。料金は index.html の items と金額の設定をそのまま使う。メニューや説明を変えたら、ここの英語も直す
module.exports=({H,C,P,items,url,esc,ALT,ga,img,wall})=>{
const num=n=>{const m=H.match(new RegExp(`\\b${n}=([\\d.]+)`));if(!m)throw Error('en.js: '+n);return +m[1]};
const ext=+H.match(/\bEXT=\{portrait:(\d+)/)[1];
const yen=n=>'¥'+n.toLocaleString('en-US');
const VIDEO=num('VIDEO'),DIGA=num('DIGEST_ALL'),DIG=num('DIGEST'),CUT=num('CUT'),NIGHT=num('NIGHT');
const MENU={live30:['Up to 30 minutes','50+ photos'],live45:['Up to 45 minutes','50+ photos'],live60:['Up to 60 minutes','75+ photos'],liveall:['Full event or solo show','100+ photos'],
 port:['40 shots','1-hour session, delivered in about a week'],port80:['80 shots','2-hour session, delivered in about a week'],
 artist:['1 to 1.5 hours','30+ photos, delivered in about a week'],
 short:['Vertical video for social media','Delivered in 1 week or more'],mv:['Music video','Delivered in 2 weeks or more'],edit:['1-minute video','Delivered in 3 to 7 days']};
const CAT={live:'Live shows',portrait:'Portraits and profile photos',artist:'Artist photos and cover art',movie:'Video'};
for(const i of items)if(!MENU[i.id]||!CAT[i.c])throw Error('en.js に英語がないメニュー: '+i.id);
const note={
 live:`Photos only, video only, or both. The 30, 45 and 60-minute menus cost the same either way. With video, a full event or solo show starts at ${yen(items.find(i=>i.id==='liveall').p+VIDEO)}. When you book both, the number of photos depends on the balance. A digest video is +${yen(DIG)} (+${yen(DIGA)} for a full event or solo show).`,
 portrait:`Extra time is +${yen(ext)} per 30 minutes. Extra shots are +${yen(CUT)} per 10 (up to 20 more for 40 shots, or 40 more for 80 shots). Please arrange any permission needed for the location.`,
 artist:`Extra time is +${yen(ext)} per 30 minutes.`,movie:''};
const rate=c=>{const l=items.filter(i=>i.c===c);return l.length?`<h3>${CAT[c]}</h3><div>${l.map(i=>`<div class="r"><span><b>${MENU[i.id][0]}</b><small>${MENU[i.id][1]}</small></span><span class="y">from ${yen(i.p)}</span></div>`).join('')}</div>${note[c]?`<p class="small n">${note[c]}</p>`:''}`:''};
const css=H.match(/<style>[\s\S]*?<\/style>/)[0], fonts=(H.match(/<link [^>]*fonts\.[^>]*>/g)||[]).join('\n');
const head2=H.slice(H.indexOf('<style>\nheader{'));const hcss=head2.slice(0,head2.indexOf('</style>')+8);
const sns=H.match(/<div class="sns">[\s\S]*?<\/div>/)[0].replace(/（新しいタブで開く）/g,' (opens in a new tab)');
const t='Kohei | Live music photographer in Tokyo', d='Photographer based in Tokyo and Kanagawa, Japan. Live shows (photo and video), artist photos, cover art, portraits and music videos. Rates and booking information.';
const pics=P.works.slice(0,6);
const mail='koo.photo.0116@gmail.com', body='Name:\nBand / artist:\nDate:\nVenue and time:\nPhoto, video or both:\nMessage:\n';
return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<base href="/">
<title>${t}</title>
<meta name="description" content="${esc(d)}">
<link rel="canonical" href="${url('/en/')}">${ALT}
<meta property="og:type" content="website"><meta property="og:site_name" content="Kohei"><meta property="og:locale" content="en_US">
<meta property="og:title" content="${t}"><meta property="og:description" content="${esc(d)}"><meta property="og:url" content="${url('/en/')}"><meta property="og:image" content="${url('/og.jpg')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${ga}
${fonts}
${css}
${hcss}
<style>
section{min-height:0;padding-bottom:0}section:last-of-type{padding-bottom:clamp(56px,8vw,96px)}
.lead{text-align:center}.lead p{margin-top:10px;color:var(--sub)}
.gal{max-width:1180px;margin:clamp(28px,4vw,44px) auto 0;display:flex;gap:clamp(6px,1.1vw,14px);align-items:flex-start}
.gal>div{flex:1;display:grid;gap:clamp(6px,1.1vw,14px)}
h3{margin-top:36px}h3+div{margin-top:10px}
.r{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 0;border-top:1px solid var(--line)}.r small{display:block;font-size:14px;color:var(--sub)}.y{flex:none;white-space:nowrap;font-weight:700}
.n{padding-top:12px;border-top:1px solid var(--line)}
dl>div{padding:18px 0;border-top:1px solid var(--line)}dl{margin-top:20px}dt{font-weight:700}
.btn{margin-top:12px}.btns{margin-top:24px}
footer{border-top:1px solid var(--line);padding:22px var(--g) 30px;text-align:center;font-size:14px;color:var(--sub)}footer a{display:inline-block;padding:10px 12px}
</style>
</head>
<body>
<header>
 <a class="logo" href="/en/">_Koo_photo_</a>
 <nav aria-label="Menu"><a href="/en/#rates">Rates</a><a href="/en/#info">Info</a><a href="/en/#contact">Contact</a><a href="/" lang="ja" hreflang="ja">日本語</a></nav>
 ${sns}
</header>
<main>
<section>
 <div class="lead"><h1>Kohei</h1><p>Live shows (photo and video), artist photos, cover art and portraits<br>Tokyo and Kanagawa, Japan</p></div>
 <div class="gal">${wall(pics).replace(/<button[^>]*>|<\/button>/g,'').replace(/alt="[^"]*"/g,'alt="Photo by Kohei"')}</div>
</section>
<section id="rates"><div class="col">
 <h2>Rates</h2>
 <p>Tax is included. Travel is separate.</p>
 ${Object.keys(CAT).map(rate).join('\n ')}
 <p class="small n" style="margin-top:28px">For shoots between 23:00 and 5:00, live shows, artist photos and video are ×${NIGHT}, not including travel. The final price is confirmed after we discuss the details.</p>
</div></section>
<section id="info"><div class="col">
 <h2>Info</h2>
 <dl>
  <div><dt>How it works</dt><dd>Send a message by email or DM. We agree on the price and date. Payment is due before the shoot. Then I deliver the files.</dd></div>
  <div><dt>Travel</dt><dd>Round-trip train fare. The minimum is ¥1,000. Above that, it is rounded up to the next ¥500.</dd></div>
  <div><dt>Delivery for live shows</dt><dd>Photos: same day to 1 day later<br>Video: same day to 3 days later<br>Audio: same day to 1 day later<br>For rush delivery, please tell me by the day before. There is no extra charge.</dd></div>
  <div><dt>How files are sent</dt><dd>Same day: AirDrop<br>Later: GigaFile (download link)</dd></div>
  <div><dt>Cancellation</dt><dd>The day before: 50%<br>On the day: 100%<br>Cancellation fees are paid by bank transfer.</dd></div>
  <div><dt>Using the photos and videos</dt><dd>You are free to use them. Please mention or tag @_koo_photo_ on social media, and credit @_koo_photo_ on websites.</dd></div>
  <div><dt>File storage</dt><dd>I keep delivered files for 3 months, counting the month of the shoot.</dd></div>
  <div><dt>If files are damaged</dt><dd>Files are backed up four times. If a file is still damaged and can't be delivered, I refund half of the fee, not including travel.</dd></div>${C.ga4?`
  <div><dt>Analytics</dt><dd>This site uses Google Analytics, which uses cookies to send information such as pages viewed to Google. <a href="https://policies.google.com/technologies/partner-sites?hl=en">How Google uses this information</a></dd></div>`:''}
 </dl>
</div></section>
<section id="contact"><div class="col">
 <h2>Contact</h2>
 <p>Please include your name, band or artist name, the date, the venue and time, and whether you need photos, video or both. It is fine if some details are not decided yet.</p>
 <div class="btns">
  <a class="btn" href="mailto:${mail}?subject=${encodeURIComponent('Photo / video inquiry')}&amp;body=${encodeURIComponent(body)}">Email</a>
  <a class="btn alt" href="https://ig.me/m/_koo_photo_" target="_blank" rel="noopener">Instagram DM</a>
  <a class="btn alt" href="https://x.com/_koo_photo_" target="_blank" rel="noopener">X DM</a>
 </div>
 <p class="small" style="margin-top:16px">Email: ${mail}<br><a href="/contact/" hreflang="ja">Availability calendar (Japanese)</a>: ○ open, △ open at some times, × booked</p>
</div></section>
</main>
<footer><a href="https://www.instagram.com/_koo_photo_">Instagram</a><a href="https://x.com/_koo_photo_">X</a><a href="/" lang="ja" hreflang="ja">日本語</a></footer>
</body>
</html>
`};
