import { useState } from 'react';
import { useTripStore, updateTrip } from '../../stores/tripStore';
import { toast } from '../../stores/uiStore';
import { modal } from '../../stores/modalStore';
import { useModalContext } from '../../components/modal/ModalContext';
import ProgressCard from '../../components/common/ProgressCard';
import CheckRow from '../../components/common/CheckRow';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Fab, { addActions } from '../../components/common/Fab';
import { cx } from '../../utils/helpers';
import { DEFAULT_TAG, addTodos } from './todoActions';
import { openVoiceTodo } from './voiceTodo';

const ALL = '全部';
const tagOf = (t) => t.tag || DEFAULT_TAG;
/** 所有標籤：自訂順序的標籤清單＋項目上用到的（「行前」固定在第一個） */
const allTags = (todos, saved = []) => [...new Set([DEFAULT_TAG, ...saved, ...todos.map(tagOf)])];

/** 待辦與行李：一份清單，用標籤篩選 */
export default function TodoListTab() {
  const todos = useTripStore((s) => s.todos);
  const showDone = useTripStore((s) => s.ui.showDone);
  const savedTags = useTripStore((s) => s.todoTags);
  const [filter, setFilter] = useState(ALL);

  const tags = allTags(todos, savedTags);
  const active = filter === ALL || tags.includes(filter) ? filter : ALL;
  const shown = active === ALL ? todos : todos.filter((t) => tagOf(t) === active);
  const pending = shown.filter((t) => !t.done);
  const done = shown.filter((t) => t.done);
  const count = (tag) => todos.filter((t) => tagOf(t) === tag && !t.done).length;

  const patch = (id, fn) => updateTrip((s) => { const t = s.todos.find((x) => x.id === id); if (t) fn(t); });
  const toggle = (id) => patch(id, (t) => { t.done = !t.done; });
  const remove = (id) => { updateTrip((s) => { s.todos = s.todos.filter((x) => x.id !== id); }); toast('已刪除'); };
  const edit = (id, text) => { patch(id, (t) => { t.text = text; }); toast('已更新'); };

  const presetTag = active === ALL ? DEFAULT_TAG : active;
  const openAdd = () => openTodoForm({ tags, tag: presetTag });

  const row = (t) => (
    <CheckRow key={t.id} text={t.text} done={t.done} onToggle={() => toggle(t.id)} onDelete={() => remove(t.id)} onEdit={(text) => edit(t.id, text)}
      tag={active === ALL ? tagOf(t) : null} onTag={() => openTodoForm({ tags, tag: tagOf(t), item: t })} />
  );

  return (
    <>
      <div className="todo-tags" role="tablist" aria-label="依標籤篩選">
        {[ALL, ...tags].map((tag) => (
          <button key={tag} type="button" role="tab" aria-selected={tag === active}
            className={cx('todo-tag', tag === active && 'is-active')} onClick={() => setFilter(tag)}>
            {tag === ALL ? '全部' : `#${tag}`}
            <span className="todo-tag__n">{tag === ALL ? todos.filter((t) => !t.done).length : count(tag)}</span>
          </button>
        ))}
        <button type="button" className="todo-tag todo-tag--manage" onClick={openTagManager} aria-label="管理標籤">
          <Icon name="edit" />標籤
        </button>
      </div>

      <ProgressCard label={active === ALL ? '準備進度' : `#${active} 進度`} done={done.length} total={shown.length} unit="已完成" />

      <div className="row-between">
        <h2 className="section-title">待辦（{pending.length}）</h2>
        <button className="switch" role="switch" aria-checked={showDone} onClick={() => updateTrip((s) => { s.ui.showDone = !s.ui.showDone; })}>
          顯示已完成<span className="switch__track"><span className="switch__knob" /></span>
        </button>
      </div>
      <div className="list">
        {pending.map(row)}
        {!pending.length && <div className="empty"><span className="empty__title">{shown.length ? '都完成了，準備出發！' : '這個標籤還沒有項目'}</span></div>}
        {showDone && done.map(row)}
      </div>
      {!showDone && done.length > 0 && <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>已隱藏 {done.length} 項已完成</p>}

      <Fab label="新增待辦" actions={addActions({
        voiceDesc: `用說的快速新增（#${presetTag}）`, textDesc: '輸入內容並選標籤',
        onText: openAdd, onVoice: () => openVoiceTodo(openAdd, presetTag)
      })} />
    </>
  );
}

/** 新增或更換標籤：item 有值時為編輯既有項目 */
function openTodoForm({ tags, tag, item }) {
  modal.open({ title: item ? '編輯待辦' : '新增待辦', content: <TodoForm tags={tags} tag={tag} item={item} /> });
}

function TodoForm({ tags, tag: initialTag, item }) {
  const { close } = useModalContext();
  const [text, setText] = useState(item?.text || '');
  const [tag, setTag] = useState(initialTag);
  const [newTag, setNewTag] = useState('');

  function save(e) {
    e.preventDefault();
    const finalTag = newTag.trim() || tag;
    if (item) {
      const t = text.trim();
      if (!t) return toast('請填寫內容');
      updateTrip((s) => { const x = s.todos.find((y) => y.id === item.id); if (x) Object.assign(x, { text: t, tag: finalTag }); });
      toast('已更新');
    } else {
      // 可用逗號、頓號或換行一次加多筆
      const texts = text.split(/[,，、\n]/).map((x) => x.trim()).filter(Boolean);
      if (!texts.length) return toast('請填寫內容');
      addTodos(texts, finalTag);
      toast(`已新增 ${texts.length} 項到 #${finalTag}`);
    }
    close();
  }

  return (
    <form className="form" noValidate onSubmit={save}>
      <label className="field">
        <span className="field__label">內容</span>
        <input className="field__input" value={text} onChange={(e) => setText(e.target.value)} autoFocus
          placeholder={item ? '' : '例如：保暖外套、行動電源'} />
        {!item && <span className="field__hint">用逗號或頓號隔開可以一次加多筆</span>}
      </label>
      <div className="field">
        <span className="field__label">標籤</span>
        <div className="todo-tags todo-tags--pick">
          {tags.map((t) => (
            <button key={t} type="button" className={cx('todo-tag', !newTag.trim() && t === tag && 'is-active')}
              onClick={() => { setTag(t); setNewTag(''); }}>#{t}</button>
          ))}
        </div>
        <input className="field__input" value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="或輸入新標籤，例如：藥妝" />
      </div>
      <Button type="submit" variant="primary" block><Icon name="check" />{item ? '儲存' : '新增'}</Button>
    </form>
  );
}

/* ---------- 標籤管理：新增、改名、刪除 ---------- */
function openTagManager() {
  modal.open({ title: '管理標籤', content: <TagManager /> });
}

/** 把標籤清單寫回（去重、去掉預設標籤） */
const saveTags = (s, list) => { s.todoTags = [...new Set(list.filter((t) => t && t !== DEFAULT_TAG))]; };

function TagManager() {
  const todos = useTripStore((s) => s.todos);
  const savedTags = useTripStore((s) => s.todoTags);
  const tags = allTags(todos, savedTags);
  const [name, setName] = useState('');

  function add(e) {
    e.preventDefault();
    const t = name.trim().replace(/^#/, '');
    if (!t) return toast('請輸入標籤名稱');
    if (tags.includes(t)) return toast(`已經有 #${t}`);
    updateTrip((s) => saveTags(s, [...allTags(s.todos, s.todoTags), t]));
    setName('');
    toast(`已新增 #${t}`);
  }

  function rename(oldTag, input) {
    const t = input.trim().replace(/^#/, '');
    if (!t || t === oldTag) return false;
    if (tags.includes(t)) { toast(`已經有 #${t}`); return false; }
    updateTrip((s) => {
      s.todos.forEach((x) => { if (tagOf(x) === oldTag) x.tag = t; });
      saveTags(s, allTags(s.todos, s.todoTags).map((x) => (x === oldTag ? t : x)));
    });
    toast(`已改名為 #${t}`);
    return true;
  }

  async function remove(tag) {
    const n = todos.filter((x) => tagOf(x) === tag).length;
    if (n && !(await modal.confirm({ message: `刪除 #${tag}？裡面的 ${n} 個項目會移到 #${DEFAULT_TAG}。`, confirmText: '刪除' }))) return;
    updateTrip((s) => {
      s.todos.forEach((x) => { if (tagOf(x) === tag) x.tag = DEFAULT_TAG; });
      saveTags(s, allTags(s.todos, s.todoTags).filter((x) => x !== tag));
    });
    toast(`已刪除 #${tag}`);
  }

  return (
    <div className="form">
      <ul className="tag-manage">
        {tags.map((t) => (
          <TagRow key={t} tag={t} count={todos.filter((x) => tagOf(x) === t).length} fixed={t === DEFAULT_TAG}
            onRename={(v) => rename(t, v)} onDelete={() => remove(t)} />
        ))}
      </ul>
      <form className="tag-manage__add" onSubmit={add}>
        <input className="field__input" value={name} onChange={(e) => setName(e.target.value)} placeholder="新標籤，例如：藥妝" aria-label="新標籤名稱" />
        <Button type="submit" variant="primary"><Icon name="plus" />新增</Button>
      </form>
      <span className="field__hint">直接點名稱就能改名；「#{DEFAULT_TAG}」是預設標籤，不能刪除</span>
    </div>
  );
}

function TagRow({ tag, count, fixed, onRename, onDelete }) {
  const [draft, setDraft] = useState(tag);
  const commit = () => { if (!onRename(draft)) setDraft(tag); };
  return (
    <li className="tag-manage__row">
      <span className="tag-manage__hash">#</span>
      {fixed ? <span className="tag-manage__name">{tag}</span> : (
        <input className="tag-manage__name" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } if (e.key === 'Escape') { setDraft(tag); e.currentTarget.blur(); } }}
          aria-label={`標籤名稱：${tag}`} />
      )}
      <span className="small muted">{count} 項</span>
      {!fixed && <button type="button" className="tag-manage__del" onClick={onDelete} aria-label={`刪除標籤 ${tag}`}><Icon name="trash" /></button>}
    </li>
  );
}
