import { app, BrowserWindow, ipcMain, Tray, Menu } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { createTomatoIcon } from './icon'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

// ── Tray ───────────────────────────────────────────
let trayMode = '🍅 专注'
let trayTime = '25:00'

function updateTrayMenu(): void {
  if (!tray) return
  tray.setToolTip(`🍅 ${trayMode} — ${trayTime}`)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: `${trayMode} — ${trayTime}`,
      enabled: false
    },
    { type: 'separator' },
    {
      label: '显示窗口',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
      }
    },
    { type: 'separator' },
    {
      label: '▶ 开始/暂停',
      click: () => {
        mainWindow?.webContents.send('tray-action', 'toggle')
      }
    },
    {
      label: '↺ 重置',
      click: () => {
        mainWindow?.webContents.send('tray-action', 'reset')
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
}

function createTray(): void {
  const icon = createTomatoIcon(32)
  // Resize to appropriate platform tray size
  const trayIcon = icon.resize({ width: 16, height: 16, quality: 'best' })
  tray = new Tray(trayIcon)
  tray.setToolTip('🍅 番茄钟')

  updateTrayMenu()

  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow?.show()
      mainWindow?.focus()
    }
  })

  // Receive tray updates from renderer
  ipcMain.on('update-tray', (_event, timeText: string) => {
    trayTime = timeText
    updateTrayMenu()
  })

  ipcMain.on('update-tray-mode', (_event, mode: string) => {
    const labels: Record<string, string> = {
      work: '🍅 专注',
      shortBreak: '☕ 短休',
      longBreak: '🌿 长休'
    }
    trayMode = labels[mode] || '🍅 专注'
    updateTrayMenu()
  })
}

// ── Window ─────────────────────────────────────────
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 520,
    minWidth: 340,
    minHeight: 460,
    show: false,
    frame: false,
    transparent: true,
    resizable: true,
    alwaysOnTop: false,
    skipTaskbar: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false
    }
  })

  // Set window & taskbar icon
  mainWindow.setIcon(createTomatoIcon(256))

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// ── IPC ────────────────────────────────────────────
ipcMain.handle('toggle-always-on-top', () => {
  if (mainWindow) {
    const newVal = !mainWindow.isAlwaysOnTop()
    mainWindow.setAlwaysOnTop(newVal)
    return newVal
  }
  return false
})

ipcMain.handle('get-always-on-top', () => {
  return mainWindow?.isAlwaysOnTop() ?? false
})

ipcMain.handle('minimize-to-tray', () => {
  mainWindow?.hide()
})

ipcMain.handle('minimize-window', () => {
  mainWindow?.minimize()
})

ipcMain.handle('close-window', () => {
  mainWindow?.hide()
})

// ── App Lifecycle ──────────────────────────────────
app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.pomodoro.timer')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()
  createTray()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      mainWindow?.show()
    }
  })
})

app.on('before-quit', () => {
  app.isQuitting = true
})
