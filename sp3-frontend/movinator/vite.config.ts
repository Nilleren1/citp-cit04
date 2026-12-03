import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  // The backend's CORS only allows this port, so fail instead of moving to another one.
  server: { port: 5173, strictPort: true },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
