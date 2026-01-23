import { useState } from 'react'

/**
 * Component that displays Electron, Chromium, and Node.js version information
 * Uses the electron API exposed via contextBridge in the preload script
 */
function Versions(): React.JSX.Element {
  const [versions] = useState(window.electron.process.versions)

  return (
    <ul className="versions">
      <li className="electron-version">Electron v{versions.electron}</li>
      <li className="chrome-version">Chromium v{versions.chrome}</li>
      <li className="node-version">Node v{versions.node}</li>
    </ul>
  )
}

export default Versions
