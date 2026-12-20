import { useState, useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import Icon from '../../components/common/Icon';
import Button from '../../components/common/Button';

const tickets = [
  ['影城入園', [4,6,8]],
  ['任天堂世界', [1,2,3]],
  ['美食券', [13,14,15]],
  ['關西樂享周遊券', [10,11,12]]
];

function TicketWallet({ uid }) {
  const [pdf, setPdf] = useState(null);
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(true);
  const [url, setUrl] = useState('');
  const [status, say] = useState('讀取中…');
  const key = new URL('/private-usj-20261222/' + encodeURIComponent(uid), location.origin).href;
  const cache = () => caches.open('travel-personal-pdf');
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const response = await (await cache()).match(key);
        const file = await response?.blob();
        if (live) {
          setPdf(file);
          // 舊版快取僅接受已核對的原票。
          setVerified(Boolean(file) && response.headers.get('X-Ticket-Layout') !== 'unknown');
          say(file ? '已存於此瀏覽器' : '請選取票券 PDF');
        }
      } catch { if (live) say('此瀏覽器僅供暫時開啟'); }
      finally { if (live) setBusy(false); }
    })();
    return () => { live = false; };
  }, [key]);
  useEffect(() => {
    const link = pdf ? URL.createObjectURL(pdf) : '';
    setUrl(link);
    return () => { if (link) URL.revokeObjectURL(link); };
  }, [pdf]);
  async function add(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    say('正在讀取 PDF…');
    try {
      const bytes = await file.arrayBuffer();
      if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes('%PDF-')) {
        say('匯入失敗，請選擇 PDF 格式的票券。');
        return;
      }
      let matched = false;
      if (file.size === 5360196 && globalThis.crypto?.subtle) {
        const digest = await crypto.subtle.digest('SHA-256', bytes).catch(() => null);
        matched = digest && Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('') === '090b7fc3bc6004a72e69ae404a0e5fed0ce4bb5b060e93c3c8a7d2f2532b4408';
      }
      const blob = new Blob([bytes], { type: 'application/pdf' });
      setVerified(matched);
      setPdf(blob);
      try {
        await (await cache()).put(key, new Response(blob, { headers: { 'X-Ticket-Layout': matched ? 'original' : 'unknown' } }));
        say('匯入成功，已存於此瀏覽器。');
      } catch { say('匯入成功，僅本次可用，請另存原檔。'); }
    } catch { say('讀取失敗，請先下載到裝置再重新選取。'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm('移除此瀏覽器內的環球影城票券？')) return;
    try {
      if (globalThis.caches) await (await cache()).delete(key);
      setPdf(null); say('已移除');
    } catch { say('無法清除快取，請檢查瀏覽器設定'); }
  }
  const page = verified ? tickets[0][1][0] : 1;
  return <article className="card card--pad" style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:12,marginBottom:16,overflowWrap:'anywhere'}}>
    <h2 className="section-title"><Icon name="qr" /> 入園 QR Code</h2>
    <div className="small muted">12/22（二） · 成人 × 3　任天堂世界 13:30</div>
    <details style={{background:'#fff5e8',color:'#202d48',padding:'10px 12px',borderRadius:12,lineHeight:1.65,fontSize:14}}>
      <summary style={{cursor:'pointer',fontWeight:750}}>3 人都有入場保證券，不用搶整理券<br/><span style={{fontWeight:500}}>13:30 任天堂世界 · 查看入場步驟</span></summary>
      <div style={{borderTop:'1px solid #decdb8',marginTop:8,paddingTop:8}}>
        <b>早上｜影城大門</b><br/>依序出示原始 PDF 第 4、6、8 頁，每人一張。<br/>
        <b>13:15｜建議抵達任天堂世界入口</b><br/>先備好第 1、2、3 頁。13:15 是建議集合時間。<br/>
        <b>13:30｜按票面時間進入園區</b><br/>每人出示一張保證券，逾時失效。這三張券只保證進入任天堂世界，遊樂設施仍要排隊。
        <a href="https://www.usj.co.jp/web/zh/tw/enjoy/numbered-ticket/timed-entry-ticket-category" target="_blank" rel="noreferrer">保證券說明</a>
      </div>
    </details>
    <aside aria-label="官方 App 使用建議" style={{fontSize:14,lineHeight:1.6,padding:'10px 12px',borderRadius:12,background:'#eef4fa',color:'#202d48'}}>
      <strong>需要下載 USJ 官方 App 嗎？</strong>
      <div>不用。三人都有 13:30 的任天堂世界入場保證券，出示各自的完整票面即可。</div>
      <div>建議一人下載，方便查即時排隊時間，也能用地圖找遊樂設施、餐廳和洗手間。</div>
      <a href="https://www.usj.co.jp/web/zh/tw/enjoy/numbered-ticket/app/timed-entry-ticket" target="_blank" rel="noreferrer" style={{display:'inline-block',paddingTop:6,fontWeight:700,textDecoration:'underline'}}>USJ 官方 App 介紹與下載 ↗</a>
    </aside>
    {(!pdf || verified) && <div className="usj-pages">
      {tickets.map(([name, pages]) => (
        <div key={name}>
          <strong>{name}</strong>
          {pages.map(n => url
            ? <a className="btn btn--sm" key={n} href={url + '#page=' + n} target="_blank" rel="noopener noreferrer" aria-label={name + '第' + n + '頁'}>{n} 頁</a>
            : <button className="btn btn--sm" type="button" disabled key={n}>{n} 頁</button>)}
        </div>
      ))}
    </div>}
    {url ? <div style={{position:'relative'}}>
      <iframe key={page} title="票券原檔預覽" tabIndex={-1} aria-hidden="true"
        style={{display:'block',width:'100%',height:'clamp(120px, 22vh, 180px)',border:0,borderRadius:10,pointerEvents:'none'}}
        src={url + '#page=' + page + '&toolbar=0&view=FitH'} />
      <a href={url + '#page=' + page} target="_blank" rel="noopener noreferrer" style={{display:'block',paddingTop:8,textDecoration:'none'}}>
        <span style={{position:'absolute',inset:0}} />
        <span className="btn btn--primary btn--block"><Icon name="external" />開啟完整票券 PDF</span>
      </a>
    </div> :
      <label className="btn btn--block" style={{position:'relative'}}>{busy ? '讀取中…' : '匯入票券 PDF'}
        <input aria-label="匯入票券 PDF" style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:0,cursor:'pointer'}} type="file" accept=".pdf,application/pdf" disabled={busy} onChange={add}/>
      </label>}
    <div className="row-between">
      <span className="small muted" role="status">{status}</span>
      {url && <Button size="sm" variant="danger" disabled={busy} onClick={remove}>移除</Button>}
    </div>
    {pdf && !verified && <strong className="small">無法確認票券頁碼，請開啟完整 PDF，手動找到對應的 QR Code。</strong>}
    <div className="small muted">請出示完整 PDF 票面，勿裁切、加工或只出示 QR Code 截圖。{verified && pdf && '若未自動跳頁，請滑到上方標示的頁碼。'}手機請另存 PDF 備用。</div>
  </article>;
}
import { useTripStore } from '../../stores/tripStore';
import { tripRangeText } from '../../utils/date';
import UsjTab from '../todo/UsjTab';

/** 環球影城（獨立頁，放在「更多」） */
export default function UsjPage() {
  const [panel, setPanel] = useState('tickets');
  const { user } = useAuth();
  const trip = useTripStore((s) => s.trip);
  return (
    <>
      <header className="page-head">
        <h1 className="page-title">環球影城</h1>
        <div className="page-sub">{trip.name} · {tripRangeText(trip)}</div>
      </header>
      <main className="content content--usj">
        <div role="group" aria-label="環球影城分頁" style={{display:'grid', gridTemplateColumns:'repeat(3,minmax(0,1fr))', gap:8}}>
          {[['tickets','入園 QR'],['transport','交通方式'],['info','其他資訊']].map(([id,label]) => (
            <button key={id} type="button" style={{minWidth:0,paddingInline:4}} className={panel===id?'btn btn--primary':'btn'} aria-pressed={panel===id} onClick={()=>setPanel(id)}>{label}</button>
          ))}
        </div>
        <div hidden={panel !== 'tickets'} style={{minWidth:0}}>
          {user?.uid && <TicketWallet key={user.uid} uid={user.uid} />}
        </div>
        {panel === 'transport' && <UsjTransport />}
        {panel === 'info' && <UsjTab />}
      </main>
    </>
  );
}

import './transport.css';

const railSource = 'https://www.usj.co.jp/web/ja/jp/access/train';
const metroSource = 'https://subway.osakametro.co.jp/station_guide/Y/y15/';

function RoutePhoto({ src, caption, source, label, diagram }) {
  return <figure>
    <button type="button" className="usj-zoom" aria-label={'放大：' + caption}
      onClick={e => e.currentTarget.nextElementSibling.showModal()}>
      <img loading="lazy" className={diagram ? 'rail-diagram' : ''} src={src} alt={caption} />
      <i aria-hidden="true" className="bi bi-arrows-angle-expand" />
    </button>
    <dialog aria-label={caption}>
      <div><img src={src} alt={caption} loading="lazy" /></div>
      <form method="dialog"><button className="btn btn--block">關閉</button></form>
    </dialog>
    <figcaption><a href={source} target="_blank" rel="noreferrer">{label} ↗</a> {caption}</figcaption>
  </figure>;
}

function UsjTransport() {
  const jump = (s, label) => <a href={'https://www.youtube.com/watch?v=8u40N_Euz7w&t='+s+'s'} target="_blank" rel="noreferrer">▶ {label}</a>;
  const photo = (i, s, caption) => <RoutePhoto src={'./covers/usj-walk-'+i+'.jpg'} caption={caption}
    source={'https://www.youtube.com/watch?v=8u40N_Euz7w&t='+s+'s'}
    label={'▶ '+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')} />;
  const map = (id, caption) => <RoutePhoto src={'./covers/usj-'+id+'.jpg'} caption={caption}
    source={railSource} label="USJ" diagram />;
  return <article className="usj-trip" aria-label="環球影城交通攻略">
    <header>
      <small>12 / 22　心齋橋長堀通哈頓飯店出發</small>
      <h2>從四橋搭電車去環球影城</h2>
      <div className="usj-stations">
        {['四橋','大阪難波','西九條','環球城'].map(stop => <b key={stop}>{stop}</b>)}
      </div>
      <p>轉乘 2 次 · 出站後穿過 CityWalk 到入口</p>
    </header>
    <p>早上從飯店出門，先找四橋站 2 號入口。今天最容易走錯的地方在難波，記住要找「阪神 大阪難波」，就能接上往西九條的車。</p>
    <h3><span>01</span> 四橋 → 難波</h3>
    <strong>大阪 Metro 四橋線　Y14 → Y15</strong>
    <p>搭往「住之江公園」方向的電車，一站就下車。出閘後跟著「阪神・近鉄」指標走到大阪難波站。別跟著機場那天熟悉的南海標誌走。</p>
    <RoutePhoto src="./covers/usj-Y15_.jpg" source={metroSource} label="大阪 Metro" caption="難波站構內圖。從藍色四橋線找往阪神的通道，點開可放大拖曳。" />
    <h3><span>02</span> 大阪難波 → 西九條</h3>
    <strong>阪神難波線　往尼崎方向</strong>
    <p>進入大阪難波站後，在月台看板確認列車停靠「西九条」。下圖左半段是阪神，灰色那段才是 JR。圖上的 13 分鐘從大阪難波起算，另留步行、等車和轉乘時間。</p>
    {map('time-osaka-namba','在中間的西九條換車。')}
    {photo(0,334,'先在路線圖找到西九條，再看往櫻島的支線。')}
    <h3><span>03</span> 西九條 → 環球城</h3>
    <strong>JR 夢咲線（櫻島線）　往桜島方向</strong>
    <p>出阪神閘門，跟著 JR 標誌重新進站。車程約 5 分鐘，看到「ユニバーサルシティ」就下車，別坐到終點櫻島。</p>
    {map('time-nishikujo','從西九條出發，經安治川口就到環球城。')}
    {photo(2,354,'認住這塊站名牌，回程也從這裡進站。')}
    <h3><span>04</span> 穿過 CityWalk 到園區</h3>
    <p>走出車站，先找京阪飯店和星巴克。沿著商店街往前，看到藍色的 Universal Studios Store，就繼續往園區入口走。</p>
    {photo(3,359,'第一個地標：京阪飯店和星巴克。')}
    {photo(4,364,'沿著藍色店面繼續走，這時就能先打開入園 QR。')}
    <aside><b>散場後，怎麼回飯店？</b>
      <p>環球城搭 JR 回西九條，轉阪神往大阪難波，再走到地鐵難波站。搭四橋線往西梅田，坐一站到四橋，從 2 號出口回飯店。</p>
    </aside>
    <h3>其他出發地與交通方式</h3>
    <details><summary>從梅田出發・JR 大阪站</summary>
      <p>在 JR 大阪站找「ユニバーサルシティ方面・桜島行」。直通車不用在西九條下車，一般環狀線則需要轉乘。</p>
      {map('road-map-train','大阪站、難波與環球城的鐵路位置。')}
      {photo(1,344,'看發車看板的目的地，時間以當天顯示為準。')}
    </details>
    <details><summary>關西機場直達巴士</summary>
    <p>機場利木津巴士往 USJ，第一航廈搭車約 50～70 分鐘，成人單程 ¥1,800。第一航廈找 3 號，第二航廈找 7 號。部分班次不停第二航廈，出發前查表確認有停「ユニバーサル・スタジオ・ジャパン」。</p>
    {photo(5,369,'第一航廈 3 號站牌有多條路線，先核對 NU 和目的地。')}
    <a href="https://www.kate.co.jp/timetable/detail/NU" target="_blank" rel="noreferrer">查機場巴士班次與票價 ↗</a>
    </details><details><summary>計程車與步行</summary>
    <p>{jump(378,'06:18')}　你們三人若想少轉車，可從飯店叫車。影片的估價從新大阪出發，四橋出發請另查即時車資。</p>
    <p>{jump(396,'06:36')}　住環球城站附近的旅客可步行到園區。從四橋出發建議搭車。</p>
    </details><footer>
      影片截圖・{jump(323,'創世小夫妻｜2026 日本環球影城攻略')}<br/>
      路線圖來源<br/>
      <a href="https://www.usj.co.jp/web/ja/jp/access/train" target="_blank" rel="noreferrer">USJ 電車路線</a>　<a href="https://www.hanshin.co.jp/station/" target="_blank" rel="noreferrer">阪神車站資訊</a>　<a href="https://subway.osakametro.co.jp/" target="_blank" rel="noreferrer">大阪 Metro</a>
    </footer>
  </article>;
}
