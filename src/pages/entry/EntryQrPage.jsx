import { useCallback, useEffect, useRef, useState } from 'react';
import { useTripStore, updateTrip } from '../../stores/tripStore';
import { blobDataURL } from '../../utils/file';
import { toast, loading } from '../../stores/uiStore';
import { modal } from '../../stores/modalStore';
import Icon from '../../components/common/Icon';
import './entry-qr.css';

const TRAVELERS = [
  { id: 'chen-bo-you', name: 'CHEN BO YOU' },
  { id: 'lee-yu-jung', name: 'LEE YU-JUNG' },
  { id: 'tsui-yung-ching', name: 'TSUI YUNG CHING' }
];

export default function EntryQrPage() {
  const [selected, setSelected] = useState(TRAVELERS[0].id);
  const saving = useRef(false);
  const entry = useTripStore((s) => s.entry);
  const traveler = TRAVELERS.find((person) => person.id === selected);
  const image = entry.travelerQrs?.[selected]?.qr || '';
  const extension = image.startsWith('data:image/jpeg') ? 'jpg' : image.startsWith('data:image/webp') ? 'webp' : 'png';

  const saveImage = useCallback(async (file) => {
    if (!file || saving.current) return;
    const person = traveler;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast('請選擇 PNG、JPG 或 WebP 圖片');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('請選擇 5 MB 以下的原圖');
      return;
    }
    // 已經有 QR Code 時先確認，避免不小心貼上別的圖片蓋掉（舊圖無法復原）
    if (useTripStore.getState().entry.travelerQrs?.[person.id]?.qr
      && !(await modal.confirm({ title: '取代 QR Code？', message: `${person.name} 已經有 QR Code，取代後舊的圖片無法復原。`, confirmText: '取代' }))) return;
    saving.current = true;
    try {
      const data = await loading.run(blobDataURL(file), '正在儲存 QR Code…');
      updateTrip((s) => {
        s.entry.travelerQrs ??= {};
        s.entry.travelerQrs[person.id] = { qr: data };
      });
      toast(`已儲存 ${person.name} 的 QR Code`);
    } catch {
      toast('圖片讀取失敗，請重試');
    } finally {
      saving.current = false;
    }
  }, [traveler]);

  useEffect(() => {
    function onPaste(event) {
      if (event.defaultPrevented || event.target.closest?.('input, textarea, [contenteditable="true"], [role="dialog"]')) return;
      const item = Array.from(event.clipboardData?.items || []).find((item) => item.kind === 'file' && item.type.startsWith('image/'));
      if (!item) return;
      event.preventDefault();
      void saveImage(item.getAsFile());
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [saveImage]);

  async function pasteImage() {
    const person = traveler;
    if (!navigator.clipboard?.read) {
      toast('請複製圖片後，在此頁面按 Ctrl+V 或 ⌘V 貼上');
      return;
    }
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((type) => ['image/png', 'image/jpeg', 'image/webp'].includes(type));
        if (type) {
          // saveImage captures the traveler selected when the paste was requested.
          await saveImage(await item.getType(type));
          return;
        }
      }
      toast(`請先複製 ${person.name} 的 QR Code 圖片，再貼上`);
    } catch {
      toast('無法讀取剪貼簿，請在此頁面按 Ctrl+V 或 ⌘V 貼上圖片');
    }
  }

  function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    void saveImage(file);
  }

  async function remove() {
    const person = traveler;
    if (await modal.confirm({ message: `移除 ${person.name} 的入境 QR Code？`, confirmText: '移除' })) {
      updateTrip((s) => { delete s.entry.travelerQrs?.[person.id]; });
    }
  }

  return <>
    <header className="page-head">
      <h1 className="page-title">日本入境</h1>
      <div className="page-sub">Visit Japan Web · 入境審查及海關申報</div>
    </header>
    <main className="content entry-qr">
      <div className="entry-qr__travelers" role="group" aria-label="選擇旅客">
        {TRAVELERS.map((person, index) => <button key={person.id} type="button"
          className={`card entry-qr__person${selected === person.id ? ' is-selected' : ''}`}
          aria-pressed={selected === person.id} onClick={() => setSelected(person.id)}>
          <span className="entry-qr__number">0{index + 1}</span>
          <strong>{person.name}</strong>
          <span className="small muted">{entry.travelerQrs?.[person.id]?.qr ? '已儲存 QR Code' : '待加入圖片'}</span>
        </button>)}
      </div>
      <article className="card card--pad entry-qr__card">
        <div className="entry-qr__heading"><Icon name="qr" /><h2 className="section-title">{traveler.name}</h2></div>
        {image ? <>
          <a className="entry-qr__image" href={image} target="_blank" rel="noopener noreferrer" aria-label={`開啟 ${traveler.name} 的 QR Code 原圖`}>
            <img src={image} alt={`${traveler.name} 的日本入境 QR Code`} />
          </a>
          <p className="small muted">點擊圖片可開啟原圖，放大出示。</p>
        </> : <div className="entry-qr__empty"><Icon name="qr" /><strong>複製 QR Code 圖片後直接貼上</strong><p>按 Ctrl+V／⌘V，或點下方「貼上圖片」。</p></div>}
        <p className="small muted" style={{ margin: 0 }}>貼上的圖片會儲存至 {traveler.name}，保留原圖清晰度。{image && '貼上新圖片會取代目前圖片。'}</p>
        <div className="btn-row">
          <button className="btn btn--primary" type="button" onClick={pasteImage}>貼上圖片</button>
          <label className="btn" htmlFor="entry-qr-file"><Icon name="upload" />{image ? '選擇其他圖片' : '選擇圖片檔案'}</label>
          {image && <><a className="btn" href={image} download={`${traveler.id}-japan-entry.${extension}`}><Icon name="download" />下載原圖</a><button className="btn btn--danger" type="button" onClick={remove}>移除</button></>}
        </div>
        <input id="entry-qr-file" className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} />
      </article>
      <a className="btn" href="https://www.vjw.digital.go.jp/" target="_blank" rel="noopener noreferrer">開啟 Visit Japan Web <Icon name="external" /></a>
    </main>
  </>;
}
