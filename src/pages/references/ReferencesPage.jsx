import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import Icon from '../../components/common/Icon';
import { useTripStore, updateTrip } from '../../stores/tripStore';
import { toast } from '../../stores/uiStore';
import { uid, mapsUrl } from '../../utils/helpers';
import { addDays, mdw, tripRangeText } from '../../utils/date';
import { dayItems } from '../../utils/itinerary';
import { filterReferences, referenceMatchesItem, referenceNote, referencePreset } from '../../utils/references';
import { openItemForm } from '../itinerary/itemEditor';
import { OSAKA_REFERENCES, REFERENCE_AREAS, REFERENCE_CATEGORIES, REFERENCE_CHECKED, TRANSPORT_REFERENCES } from '../../data/osakaReferences';
import './references.css';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const typeFor = (id) => REFERENCE_CATEGORIES.find((category) => category.id === id);

function ReferenceCard({ place, saved, onSave, day }) {
  const type = typeFor(place.type);
  const scheduled = place.match.scheduled.length > 0;
  const targetDay = day === 'all' ? place.match.day : Number(day);
  const dayLabel = place.match.days.map((day) => `D${day + 1}`).join('・');
  return <article className={`ref-card ref-card--${place.type}`}>
    <div className="ref-card__top"><span className="ref-type"><Icon bi={type.icon} />{type.label}</span>
      <button type="button" className={`ref-save${saved ? ' is-saved' : ''}`} aria-pressed={saved}
        aria-label={`${saved ? '已收藏' : '收藏'}：${place.title}`} onClick={() => onSave(place)}><Icon bi={saved ? 'bookmark-check-fill' : 'bookmark-plus'} /></button></div>
    <div className="ref-card__heading"><h3>{place.title}</h3><p lang="ja">{place.local}</p></div>
    <div className="ref-tags"><span><Icon name="pin" />{REFERENCE_AREAS.find((area) => area.id === place.area)?.label}</span>
      <span className={scheduled ? 'is-scheduled' : ''}>{scheduled ? `已排入 ${place.match.scheduledDays.map((day) => `D${day + 1}`).join('・')}` : place.match.proposed ? (dayLabel ? `${dayLabel} 可另排` : '需另外安排') : `${dayLabel} 順路候補`}</span></div>
    <p className="ref-card__highlight">{place.highlight}</p>
    <div className="ref-card__meta"><span><Icon bi="clock" />停留估計 {place.duration}</span><span><Icon name="dollar" />{place.budget}</span></div>
    <p className="ref-card__pick"><strong>可以看／點什麼</strong>{place.pick}</p>
    <details className="ref-details"><summary>行程搭配與行前確認</summary><div><p>{place.plan}</p><p>{place.caution}</p><small>以上 D1／D4 為原訂路線建議；上方標籤會依目前行程配對。</small></div></details>
    <footer className="ref-card__footer"><div className="ref-card__links"><a href={mapsUrl(place.local)} {...external}><Icon name="map" />地圖</a><a href={place.source} {...external}>官方資料<Icon bi="box-arrow-up-right" /></a></div>
      <button type="button" className="btn btn--primary btn--sm" disabled={scheduled} onClick={() => openItemForm(null, referencePreset(place, targetDay))}><Icon name={scheduled ? 'check' : 'plus'} />{scheduled ? '已在行程' : '加入行程'}</button></footer>
  </article>;
}

function CurrentRoute({ day, trip, items, onDay }) {
  const stops = day === 'all' ? [] : dayItems(items, Number(day));
  return <section className="ref-route" aria-labelledby="ref-route-title">
    <div className="ref-route__intro"><span className="ref-eyebrow">ALONG YOUR JOURNEY</span><h2 id="ref-route-title">跟著行程，挑幾間喜歡的。</h2><p>同區候補用來擇一替換；美術館與咖啡店請連同移動、候位一起留時間。</p></div>
    <div className="ref-days" role="group" aria-label="依行程日期篩選"><button type="button" aria-pressed={day === 'all'} onClick={() => onDay('all')}><span>ALL DAYS</span><strong>全部行程</strong></button>
      {Array.from({ length: trip.days }, (_, index) => <button key={index} type="button" aria-pressed={day === String(index)} onClick={() => onDay(String(index))}><span>DAY {index + 1}</span><strong>{mdw(addDays(trip.startDate, index))}</strong></button>)}</div>
    {day === 'all' ? <p className="ref-route__note">原訂動線：D1 日本橋・難波 ／ D2 USJ ／ D4 中之島・梅田。選日期可查看目前已排的行程與同區候補。</p> : <div className="ref-route__stops"><strong>D{Number(day) + 1} 目前行程 · {stops.length} 站</strong>
      {stops.length ? <p>{stops.map((stop) => stop.title).join(' ／ ')}</p> : <p>這天目前尚無行程。下方是可另外規劃的候補，請先確認其他安排，再挑同一區的幾站。</p>}
      {stops.some((stop) => /環球|usj|ユニバーサル/i.test(stop.title)) && <p className="ref-route__warning">這天以環球影城為主，保留入園與回飯店時間；市區逛店建議放別天。</p>}
      {stops.length > 0 && stops.every((stop) => stop.category === '交通' || stop.category === '住宿') && <p className="ref-route__warning">這天以交通與住宿安排為主，先保留機場報到與接駁時間。</p>}
      <Link to="/itinerary" onClick={() => updateTrip((state) => { state.ui.day = Number(day); })}>查看這天的行程<Icon name="calendar" /></Link></div>}
  </section>;
}

function TransportGuide({ trip, items }) {
  const [fare, setFare] = useState('');
  const [kind, setKind] = useState('weekday');
  const price = kind === 'weekday' ? 820 : 620;
  const total = Number(fare);
  const sky = items.find((item) => /空中庭園/.test(item.title));
  return <section className="ref-transport" aria-labelledby="ref-transport-title">
    <header className="ref-section-heading"><div><span className="ref-eyebrow">TICKETS THAT FIT</span><h2 id="ref-transport-title">交通票券，照這趟路線選。</h2><p>購買前先看已訂票券與當天路線；「定期券」與觀光一日券是不同商品。</p></div><Link to="/transit" className="btn btn--sm"><Icon name="train" />交通查詢</Link></header>
    <div className="ref-ticket-summary"><Icon bi="ticket-perforated" /><div><strong>目前建議：交通 IC 卡按次付費 ＋ 已訂的機場 rapi:t</strong><p>D2 往返 USJ 包含 JR；D4 多步行，地鐵券先算再買。{sky ? `目前空中庭園排在 D${sky.day + 1}${sky.time ? ` ${sky.time}` : ''}，` : '原訂 D4 空中庭園為 17:15，'}周遊卡免費入場限 15:00 前，傍晚需另付門票。</p><small>此為依目前行程的規劃建議。若日期、出遊範圍或既有票券改變，請重新比較。</small></div></div>
    <div className="ref-fare"><div><h3>地鐵一日券，這天划算嗎？</h3><p>只加總一日券適用路線原價；JR、南海、特急費另計。</p></div><label>使用日類型<select value={kind} onChange={(event) => setKind(event.target.value)}><option value="weekday">平日 · ¥820</option><option value="holiday">週六日／日本國定假日 · ¥620</option></select></label>
      <label>當天地鐵／市巴士原價合計（円）<input type="number" min="0" step="1" inputMode="numeric" placeholder="例如 960" value={fare} onChange={(event) => setFare(event.target.value)} /></label>
      <p className="ref-fare__result" role="status">{fare === '' ? '輸入原價合計，看看是否值得買。' : !Number.isFinite(total) || total < 0 ? '請輸入有效的非負金額。' : total > price ? `一日券約省 ¥${total - price}；前提是所有加總路線均適用。` : total === price ? '價格相同，可依使用便利性決定。' : `按次付費約少 ¥${price - total}，這天可先用 IC 卡。`}</p></div>
    <div className="ref-tickets">{TRANSPORT_REFERENCES.map((ticket) => <article className="ref-ticket" key={ticket.id}><div className="ref-ticket__heading"><span>{ticket.verdict}</span><h3>{ticket.title}</h3><strong>{ticket.price}</strong></div><dl><div><dt>適用範圍</dt><dd>{ticket.coverage}</dd></div><div><dt>如何購買</dt><dd>{ticket.purchase}</dd></div><div><dt>搭配行程</dt><dd>{ticket.fit}</dd></div></dl><p className="ref-ticket__note">{ticket.note}</p><div className="ref-card__links"><a href={ticket.source} {...external}>官方購買／使用說明<Icon bi="box-arrow-up-right" /></a>{ticket.extraSource && <a href={ticket.extraSource} {...external}>景點與時段限制</a>}</div></article>)}</div>
    <p className="ref-footnote">票價與條件查核：{REFERENCE_CHECKED}。票券依成人票比較；實際使用日 {mdw(trip.startDate)} 起，請購買前再核對官方公告。</p>
  </section>;
}

export default function ReferencesPage() {
  const trip = useTripStore((state) => state.trip);
  const items = useTripStore((state) => state.items);
  const ideas = useTripStore((state) => state.ideas);
  const [view, setView] = useState('places');
  const [type, setType] = useState('all');
  const [area, setArea] = useState('all');
  const [day, setDay] = useState('all');
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const effectiveDay = day !== 'all' && Number(day) >= trip.days ? 'all' : day;
  const savedIds = useMemo(() => new Set(OSAKA_REFERENCES.filter((place) => ideas.some((idea) => idea.referenceId === place.id || idea.title === place.title)).map((place) => place.id)), [ideas]);
  const visible = useMemo(() => filterReferences(OSAKA_REFERENCES, { type, area, day: effectiveDay, query, savedOnly, savedIds }, items, trip.days), [type, area, effectiveDay, query, savedOnly, savedIds, items, trip.days]);
  const scheduledCount = OSAKA_REFERENCES.filter((place) => items.some((item) => referenceMatchesItem(place, item))).length;

  function save(place) {
    // Re-read before mutation so repeated clicks cannot create duplicate ideas.
    if (useTripStore.getState().ideas.some((idea) => idea.referenceId === place.id || idea.title === place.title)) { toast('這間已在收集箱，可到「收集」查看或編輯'); return; }
    updateTrip((state) => { state.ideas.unshift({ id: uid(), referenceId: place.id, title: place.title,
      category: typeFor(place.type).category, desc: referenceNote(place), links: [place.source], link: place.source, images: [], image: '' }); });
    toast('已加入收集箱');
  }
  function reset() { setType('all'); setArea('all'); setDay('all'); setQuery(''); setSavedOnly(false); }

  return <main className="references-page">
    <header className="ref-hero"><div className="ref-hero__copy"><span className="ref-eyebrow">OSAKA / A LITTLE INSPIRATION</span><h1>參考<span>把喜歡的，放進旅程。</span></h1><p>從動漫街挖寶、看一場展，到坐下喝杯咖啡。<br />沿著我們的路線，留一點選擇的空間。</p><span className="ref-hero__dates">{tripRangeText(trip)}</span></div>
      <div className="ref-hero__stamp" aria-hidden="true"><Icon bi="journal-bookmark" /><span>大阪<br />寄り道手帖</span><small>YOUR OSAKA PICKS</small></div>
      <div className="ref-hero__stats"><span><strong>{OSAKA_REFERENCES.length}</strong>精選地點</span><span><strong>10 × 4</strong>四種探索</span><span><strong>{savedIds.size}</strong>已收藏</span><span><strong>{scheduledCount}</strong>已排行程</span></div></header>
    <nav className="ref-view" aria-label="參考內容"><button type="button" aria-pressed={view === 'places'} onClick={() => setView('places')}><Icon bi="compass" />店家與藝術靈感<span>40</span></button><button type="button" aria-pressed={view === 'transport'} onClick={() => setView('transport')}><Icon bi="ticket-perforated" />定期券／交通票券<span>{TRANSPORT_REFERENCES.length}</span></button></nav>
    {view === 'places' ? <>
      <CurrentRoute day={effectiveDay} trip={trip} items={items} onDay={setDay} />
      <section className="ref-discover" aria-labelledby="ref-results-title">
        <div className="ref-categories" role="group" aria-label="地點分類"><button type="button" aria-pressed={type === 'all'} onClick={() => setType('all')}><Icon bi="grid" /><span>全部靈感<small>40 個選項</small></span></button>{REFERENCE_CATEGORIES.map((category) => <button key={category.id} type="button" aria-pressed={type === category.id} onClick={() => setType(category.id)}><Icon bi={category.icon} /><span>{category.label}<small>{OSAKA_REFERENCES.filter((place) => place.type === category.id).length} 個選項</small></span></button>)}</div>
        <div className="ref-filters"><label className="ref-search"><Icon bi="search" /><span className="sr-only">搜尋店名、作品或餐點</span><input type="search" placeholder="找店名、遊戲、咖哩、手沖…" value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="ref-area"><span className="sr-only">依區域篩選</span><select value={area} onChange={(event) => setArea(event.target.value)}><option value="all">所有區域</option>{REFERENCE_AREAS.map((area) => <option key={area.id} value={area.id}>{area.label}</option>)}</select></label><button type="button" className="ref-saved-filter" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}><Icon bi={savedOnly ? 'bookmark-fill' : 'bookmark'} />只看收藏</button></div>
        <div className="ref-results-heading"><h2 id="ref-results-title">{type === 'all' ? '你的大阪靈感清單' : typeFor(type).label}<small role="status">{visible.length} 個選項</small></h2><Link to="/ideas">查看收集箱<Icon name="inbox" /></Link></div>
        <p className="ref-estimate">預算與停留時間為規劃估計，購物金額可自行調整；營業日、展期與庫存請點官方資料確認。收藏會存入既有收集箱，「加入行程」可先選日期與時間。</p>
        <div className="ref-grid">{visible.map((place) => <ReferenceCard key={place.id} place={place} saved={savedIds.has(place.id)} onSave={save} day={effectiveDay} />)}</div>
        {!visible.length && <div className="ref-empty"><Icon bi="search" /><h3>這個組合暫時沒有候補</h3><p>可換分類或區域。USJ 與機場日以原訂安排為主。</p><button type="button" className="btn" onClick={reset}>清除篩選，查看全部</button></div>}
      </section><footer className="ref-footnote">資料查核：{REFERENCE_CHECKED} · 每類 10 個地點，共 40 個。藝術類含美術館、圖書館與歷史建築。<br />搭配建議以原訂大阪五日路線整理；日期標籤依目前行程即時配對，不代表已完成訂位。</footer>
    </> : <TransportGuide trip={trip} items={items} />}
  </main>;
}
