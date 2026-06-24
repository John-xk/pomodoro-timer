// ── 励志名言 ───────────────────────────────────────

interface Quote {
  text: string
  author: string
}

// Offline fallback quotes
const FALLBACK_QUOTES: Quote[] = [
  { text: '千里之行，始于足下。', author: '老子' },
  { text: '专注是成功的基石。', author: '佚名' },
  { text: '不积跬步，无以至千里。', author: '荀子' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: '小步快跑，持续迭代。', author: '佚名' },
  { text: '完成比完美更重要。', author: '佚名' },
  { text: '你的时间有限，不要浪费于重复他人的生活。', author: 'Steve Jobs' },
  { text: '坚持就是胜利。', author: '佚名' },
  { text: 'Do it now, do it well.', author: '佚名' },
  { text: '种一棵树最好的时间是十年前，其次是现在。', author: '佚名' },
]

/** Fetch a random quote from free API, with offline fallback */
export async function fetchQuote(): Promise<Quote> {
  // Try multiple APIs in sequence
  const apis = [
    'https://api.quotable.io/random?maxLength=80',
    'https://type.fit/api/quotes'
  ]

  for (const url of apis) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
      if (!res.ok) continue

      if (url.includes('quotable')) {
        const data = await res.json()
        if (data?.content) {
          return { text: data.content, author: data.author || 'Unknown' }
        }
      } else if (url.includes('type.fit')) {
        const data = await res.json()
        if (Array.isArray(data) && data.length > 0) {
          const q = data[Math.floor(Math.random() * data.length)]
          return { text: q.text, author: q.author || 'Unknown' }
        }
      }
    } catch {
      continue // Try next API
    }
  }

  // Fallback: random from local list
  const idx = Math.floor(Math.random() * FALLBACK_QUOTES.length)
  return FALLBACK_QUOTES[idx]
}

/** Fetch and cache a quote, renew every N ms */
export function createQuotePoller(intervalMs = 600_000): {
  getCurrent: () => Quote
  refresh: () => Promise<void>
} {
  let current: Quote = FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)]

  async function refresh(): Promise<void> {
    try {
      const q = await fetchQuote()
      if (q?.text) current = q
    } catch {
      // Keep current
    }
  }

  // Initial fetch
  refresh()

  // Periodic refresh
  const timerId = setInterval(refresh, intervalMs)

  // Allow cleanup (call from React useEffect return)
  const cleanup = (): void => clearInterval(timerId)

  return { getCurrent: () => current, refresh, cleanup }
}
