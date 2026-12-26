// Googleカレンダーの予定 → schedule.json（○△×の印だけ。予定名はどこにも書き出さない）
// 使い方: node sync.js <予定のJSON> <アーティファクトの schedule.json> [--force]
const fs=require('fs');
const [evFile,artFile]=process.argv.slice(2), force=process.argv.includes('--force');
const read=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){if(d!==undefined&&e.code==='ENOENT')return d;throw e}};
let raw=read(evFile);
if(Array.isArray(raw)&&raw[0]&&raw[0].text)raw=JSON.parse(raw[0].text);
if(!raw||(!raw.events&&!raw.calendars&&!raw.summary))throw Error('予定のJSONではありません');
if(raw.nextPageToken)throw Error('続きのページがあります。全部まとめてから渡してください');
const events=raw.events||[], art=read(artFile);
const H=36e5, jst=t=>new Date(t+9*H).toISOString().slice(0,10), day0=d=>Date.parse(d+'T00:00:00+09:00');
const today=process.env.TODAY||jst(Date.now());
const SHIFT=/無印|バイト|シフト|出勤/, FULL_H=6;
const acc={}, at=d=>acc[d]||(acc[d]={full:false,shift:false,ms:0});
for(const e of events){
 if(e.status==='cancelled'||(e.attendees||[]).some(a=>a.self&&a.responseStatus==='declined'))continue;
 const shift=SHIFT.test(e.summary||''), allday=!!e.start.date;
 const s=allday?day0(e.start.date):Date.parse(e.start.dateTime), n=allday?day0(e.end.date):Date.parse(e.end.dateTime);
 if(!(n>=s))throw Error('日時を読めない予定があります');
 for(let d=day0(jst(s));d===day0(jst(s))||d<n;d+=24*H){
  const a=at(jst(d));
  if(shift)a.shift=true; else if(allday)a.full=true; else a.ms+=Math.min(n,d+24*H)-Math.max(s,d);
 }
}
const auto={};
for(const d of Object.keys(acc).sort())if(d>=today)auto[d]=acc[d].full||acc[d].ms>=FULL_H*H?'full':'part';
// カレンダー以外で△にする日（貼ってもらったシフト表など。日付だけの一覧）
const extra=read('extra.json',[]);
const pub=read('schedule.json',{}), last=read('calendar.json',{}), manual=read('manual.json',{});
const ahead=o=>Object.keys(o).filter(d=>d>=today).length;
if(!force&&ahead(last)>=4&&ahead(auto)<ahead(last)/2){console.error(`中止: 予定のある日が ${ahead(last)} 日から ${ahead(auto)} 日に減っています`);process.exit(2)}
// 予定の編集画面で手で変えた日は、手の印を優先する
for(const d of new Set([...Object.keys(pub),...Object.keys(art)]))if((art[d]||'open')!==(pub[d]||'open'))manual[d]=art[d]||'open';
for(const d of Object.keys(manual)){
 if(d<today)delete manual[d];
 // 手で○にした日に予定が増えたら、予定を優先する
 else if(manual[d]==='open'&&(auto[d]||'open')!==(last[d]||'open')&&auto[d])delete manual[d];
}
const out={...Object.fromEntries(extra.filter(d=>d>=today).map(d=>[d,'part'])),...auto};
for(const[d,v]of Object.entries(manual))if(v==='open')delete out[d];else out[d]=v;
const sort=o=>Object.fromEntries(Object.entries(o).sort()), save=(f,o)=>fs.writeFileSync(f,JSON.stringify(sort(o),null,1)+'\n');
const w={full:'×',part:'△'}, diff=[];
for(const d of [...new Set([...Object.keys(pub),...Object.keys(out)])].sort())if(d>=today&&pub[d]!==out[d])diff.push(`${d} ${w[pub[d]]||'○'}→${w[out[d]]||'○'}`);
save('schedule.json',out);save('calendar.json',auto);save('manual.json',manual);
const artSame=JSON.stringify(sort(art))===JSON.stringify(sort(out));
console.log(diff.length?diff.join('\n'):'変更なし');
console.log(artSame?'アーティファクト: 更新不要':'アーティファクト: 更新が必要');
