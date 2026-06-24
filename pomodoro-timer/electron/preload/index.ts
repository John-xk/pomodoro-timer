import { contextBridge, ipcRenderer } from 'electron'

const api = {
  toggleAlwaysOnTop: (): Promise<boolean> =>
    ipcRenderer.invoke('toggle-always-on-top'),
  getAlwaysOnTop: (): Promise<boolean> =>
    ipcRenderer.invoke('get-always-on-top'),
  minimizeToTray: (): void => {
    ipcRenderer.invoke('minimize-to-tray')
  },
  minimizeWindow: (): void => {
    ipcRenderer.invoke('minimize-window')
  },
  closeWindow: (): void => {
    ipcRenderer.invoke('close-window')
  },
  updateTray: (timeText: string): void => {
    ipcRenderer.send('update-tray', timeText)
  },
  updateTrayMode: (mode: string): void => {
    ipcRenderer.send('update-tray-mode', mode)
  },
  onTrayAction: (callback: (action: string) => void): void => {
    ipcRenderer.on('tray-action', (_event, action) => callback(action))
  }
}

contextBridge.exposeInMainWorld('electronAPI', api)
