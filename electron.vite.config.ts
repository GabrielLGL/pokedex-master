import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

/**
 * Electron Vite configuration
 * Builds the main process, preload script, and renderer (React) app
 */
export default defineConfig({
  main: {},      // Main Electron process configuration
  preload: {},   // Preload script configuration
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src') // Path alias for renderer imports
      }
    },
    plugins: [react()] // Enable React plugin for JSX compilation
  }
})
