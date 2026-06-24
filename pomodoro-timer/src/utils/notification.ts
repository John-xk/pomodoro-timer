// ── 桌面通知 ───────────────────────────────────────

let permissionGranted = false

export function requestNotificationPermission(): void {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().then((p) => {
      if (p === 'granted') permissionGranted = true
    })
  } else if ('Notification' in window && Notification.permission === 'granted') {
    permissionGranted = true
  }
}

export function notify(title: string, body: string): void {
  if (!permissionGranted) {
    requestNotificationPermission()
    return
  }
  try {
    new Notification(title, { body, silent: true })
  } catch {
    // notification not available
  }
}
