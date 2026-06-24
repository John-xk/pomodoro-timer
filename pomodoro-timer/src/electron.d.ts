export {}

interface ElectronAPI {
  toggleAlwaysOnTop: () => Promise<boolean>
  getAlwaysOnTop: () => Promise<boolean>
  minimizeToTray: () => void
  minimizeWindow: () => void
  closeWindow: () => void
  updateTray: (timeText: string) => void
  updateTrayMode: (mode: string) => void
  onTrayAction: (callback: (action: string) => void) => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
