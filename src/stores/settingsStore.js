import { create } from 'zustand';
import { get, ref } from 'firebase/database';
import { database, databasePath } from '../services/firebase';
import { createCloudSync } from '../services/cloudSync';

/* =========================================================
   使用者設定：存到 Firebase（所有授權帳號共用），localStorage 當快取
   開啟畫面在登入、雲端資料載入前就要用到，所以先讀本機快取；
   登入後以雲端為準並寫回快取，下次打開就會套用
   ========================================================= */

const KEY = 'osaka-settings';

export const DEFAULT_SETTINGS = {
  dayTransition: true,
  splashMs: 1200,          // 開啟畫面至少停留多久（毫秒，從頁面開始載入算起）
  splashFirstOnly: false,  // true：只有第一次打開停 splashMs，之後用預設 1.2 秒
  dialogueAutoplay: true,  // 開啟畫面消失後自動播放角色對話
  splashMobile: '',        // 自訂開啟畫面（直式，data URL）；空字串＝內建圖片
  splashDesktop: '',       // 自訂開啟畫面（橫式）；index.html 在 JS 載入前就讀這兩個
  navOrder: []             // 選單順序（分頁路徑）；前 4 個在底部，其餘在「更多」；空陣列＝預設
};

/** 只留認得的欄位，缺的補預設值 */
function pick(saved) {
  const next = { ...DEFAULT_SETTINGS };
  for (const k of Object.keys(DEFAULT_SETTINGS)) {
    const d = DEFAULT_SETTINGS[k];
    if (Array.isArray(d) ? Array.isArray(saved?.[k]) : typeof saved?.[k] === typeof d) next[k] = saved[k];
  }
  return next;
}

function load() {
  try {
    return pick(JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export const useSettingsStore = create(() => load());

/** 讀目前設定（非 React 程式用） */
export const getSettings = () => useSettingsStore.getState();

// index.html reads custom splash images before the app loads.
function saveLocal() {
  try {
    localStorage.setItem(KEY, JSON.stringify(getSettings()));
    return;
  } catch { /* Large splash images may exceed the storage quota. */ }
  const { splashMobile, splashDesktop, ...preferences } = getSettings();
  try { localStorage.setItem(KEY, JSON.stringify(preferences)); } catch { /* optional cache */ }
}
export const useSettingsSyncStore = create(() => ({ ready: false }));
const settingsSync = createCloudSync({
  name: 'settings', seedOnStart: false, store: useSettingsStore, normalize: pick,
  apply: (state) => { useSettingsStore.setState(state, true); saveLocal(); },
  onReady: (ready) => useSettingsSyncStore.setState({ ready })
});
export function setSettings(patch) {
  useSettingsStore.setState(patch);
  saveLocal();
}
export function startSettingsSync(uid) {
  // Capture the fallback before IndexedDB hydration can refresh localStorage.
  const local = load();
  async function loadMissing() {
    const legacy = (await get(ref(database, databasePath + 'Settings/' + uid))).val();
    const candidate = legacy && Object.keys(legacy).length ? legacy : null;
    if (candidate) {
      // Older rules could reject navOrder while other preferences survived.
      const hasOrder = Array.isArray(candidate.navOrder) && candidate.navOrder.length > 0;
      return !hasOrder && local.navOrder.length
        ? { ...candidate, navOrder: local.navOrder }
        : candidate;
    }
    const changed = Object.entries(local).some(([key, value]) =>
      Array.isArray(value) ? value.length > 0 : value !== DEFAULT_SETTINGS[key]);
    return changed ? local : null;
  }
  return settingsSync.start(databasePath + '/sharedSettings', { sessionKey: uid, loadMissing });
}
export function stopSettingsSync() {
  const wasReady = useSettingsSyncStore.getState().ready;
  settingsSync.stop();
  if (wasReady) useSettingsStore.setState({ ...DEFAULT_SETTINGS }, true);
}
