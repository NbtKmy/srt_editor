import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/srt_editor/',
  plugins: [
    react(),
    tailwindcss(),
  ],
})
