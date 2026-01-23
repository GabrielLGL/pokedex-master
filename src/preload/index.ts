import { contextBridge } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Define custom APIs that can be exposed to the renderer process
// Currently empty, but can be extended for app-specific functionality
const api = {}

/**
 * Securely expose Electron APIs to the renderer process
 * Uses contextBridge when context isolation is enabled for security
 */
if (process.contextIsolated) {
  try {
    // Expose electron-toolkit APIs (process versions, etc.)
    contextBridge.exposeInMainWorld('electron', electronAPI)
    // Expose custom app APIs
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error('Failed to expose APIs via contextBridge:', error)
  }
} else {
  // Fallback for environments without context isolation (less secure)
  // @ts-ignore - TypeScript definitions for global window extensions
  window.electron = electronAPI
  // @ts-ignore - TypeScript definitions for global window extensions
  window.api = api
}
