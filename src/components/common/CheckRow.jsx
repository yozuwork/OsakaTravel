import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { cx } from '../../utils/helpers';

/** 勾選列：onEdit 有傳入時，文字可直接編輯並在 Enter／失焦時儲存。 */
export default function CheckRow({ text, done, onToggle, onDelete, onEdit, tag, onTag }) {
  const [draft, setDraft] = useState(text);
  const ref = useRef(null);
  // 平常只顯示一行（超出用…）；滑鼠移上去或點進去編輯時換成完整內容的文字框
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const open = hover || focused;
  const fit = () => { const el = ref.current; if (el) { el.style.height = '0px'; el.style.height = el.scrollHeight + 'px'; } };
  useEffect(() => { if (open) fit(); }, [open, draft]);

  useEffect(() => { setDraft(text); }, [text]);

  function commit() {
    const next = draft.trim();
    if (!next) {
      setDraft(text);
      return;
    }
    if (next !== text) onEdit?.(next);
    if (next !== draft) setDraft(next);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      setDraft(text);
      e.currentTarget.blur();
    }
  }

  return (
    <div className={cx('check-row', done && 'is-done')} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <button type="button" className="check-row__box" role="checkbox" aria-checked={!!done} aria-label={text} onClick={onToggle}>
        <Icon name="check" />
      </button>
      {onEdit ? (
        open ? (
          <textarea ref={ref} rows={1} className="check-row__edit" value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/\n/g, ''))}
            onFocus={() => setFocused(true)}
            onBlur={() => { commit(); setFocused(false); }}
            onKeyDown={handleKeyDown} aria-label={`編輯待辦：${text}`} />
        ) : (
          <span className="check-row__edit check-row__edit--line" tabIndex={0} title={text}
            onFocus={() => { setFocused(true); requestAnimationFrame(() => ref.current?.focus()); }}>{draft}</span>
        )
      ) : (
        <span className="check-row__text" onClick={onToggle}>{text}</span>
      )}
      {tag && (
        <button type="button" className="check-row__tag" onClick={onTag} aria-label={`標籤：${tag}，點一下更換`}>#{tag}</button>
      )}
      {onDelete && (
        <button type="button" className="check-row__del" aria-label={`刪除：${text}`} onClick={onDelete}>
          <Icon name="x" />
        </button>
      )}
    </div>
  );
}
