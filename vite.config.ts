import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { notesPlugin } from './server/notes.mjs'

export default defineConfig({
  plugins: [react(), notesPlugin()],
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local-preview/**', '**/_dev/**', '**/server/**'] } },
})
