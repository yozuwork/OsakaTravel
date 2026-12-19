/** 依使用者提供的訂單截圖記錄；13:30 僅為訂單標示時間。 */
export const USJ_BOOKING = {
  date: '2026-12-22',
  ticketType: '1 日券＋超級任天堂世界™入場（送美食兌換券）＋關西樂享周遊券｜成人 × 3',
  nintendo: '方案含超級任天堂世界™入場；指定入場時段請核對憑證',
  orderNo: 'RPG800090',
  note: '預訂日期：2026-10-25｜出遊日期：2026-12-22 13:30:00｜成人 × 3。13:30 為訂單顯示的出遊時間，實際入園與任天堂世界入場時段請核對 App 憑證；於原訂購平台 App 開啟憑證。'
};

export const USJ_BOOKING_NOTE = `訂單 ${USJ_BOOKING.orderNo}｜${USJ_BOOKING.ticketType}\n${USJ_BOOKING.note}`;

export function applyDay2UsjBooking(saved) {
  const items = (saved.items || []).map((item) => {
    if (item.day !== 1 || item.title !== '日本環球影城入園' || item.note?.includes(USJ_BOOKING.orderNo)) return item;
    return { ...item, note: [item.note, USJ_BOOKING_NOTE].filter(Boolean).join('\n') };
  });
  const todos = (saved.todos || []).map((todo) => todo.text === '購買環球影城門票（考慮快速通關）'
    ? { ...todo, done: true } : todo);
  return { ...saved, items, todos, usj: { ...saved.usj, ...USJ_BOOKING } };
}
