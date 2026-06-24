// ── 可爱的鼓励话语 ─────────────────────────────────

const MESSAGES = [
  { msg: '🎉 哇塞！叮咚～你又攻下一个番茄！太棒啦！💪', emoji: '🌟' },
  { msg: '✨ 噼里啪啦～专注力爆棚！咕噜咕噜喝口水休息一下吧 🥤', emoji: '💧' },
  { msg: '🍅 咔嚓！又一个番茄被吃掉啦！你是最专注的小天才！🧠', emoji: '🏆' },
  { msg: '🎊 耶耶耶～叮叮当当！番茄时间到！超级厉害的你！🌈', emoji: '🦄' },
  { msg: '💥 砰！啪！番茄完成！哗啦啦～你的效率太高啦！🚀', emoji: '⭐' },
  { msg: '🌸 噗噗～专注时间结束啦！滴答滴答～你值得一个大大的赞！👍', emoji: '🎯' },
  { msg: '🍀 喵呜～太棒啦！咕噜咕噜～你已经完成一个满满的番茄了！📦', emoji: '💎' },
  { msg: '🎵 啦呀啦～叮咚！番茄成熟啦！咻～你真是太优秀啦！🦋', emoji: '🌈' },
  { msg: '🌻 哇哦！嗖嗖嗖～这次专注超级顺利！呼～休息一下喘口气吧！☕', emoji: '🌊' },
  { msg: '⭐ 闪闪亮亮！叮叮～番茄收集者！啪嗒啪嗒继续加油哦！🎪', emoji: '🏅' },
  { msg: '🍭 甜甜地完成啦！咕噜噜～你的专注力像糖一样甜蜜！🍬', emoji: '🎠' },
  { msg: '🦸 咻——砰！超级英雄又拯救了一个番茄！咚咚咚～继续加油！🥁', emoji: '🦸' },
]

let lastIndex = -1

export function getRandomEncouragement(): { message: string; emoji: string } {
  let idx: number
  do {
    idx = Math.floor(Math.random() * MESSAGES.length)
  } while (idx === lastIndex && MESSAGES.length > 1)
  lastIndex = idx
  return MESSAGES[idx]
}

/** Get a formatted message for a specific session count */
export function getSessionMessage(count: number): string {
  const m = getRandomEncouragement()
  const suffix = count > 0 ? `（今日已收集 ${count} 个 🍅）` : ''
  return `${m.msg} ${suffix}`
}
