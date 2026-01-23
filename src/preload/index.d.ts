import { ElectronAPI } from '@electron-toolkit/preload'

/**
 * TypeScript declarations for global window object extensions
 * Defines the APIs exposed to the renderer process via contextBridge
 */
declare global {
  interface Window {
    electron: ElectronAPI  // Electron toolkit APIs (process versions, etc.)
    api: unknown          // Custom app APIs (currently unused)
  }
}
