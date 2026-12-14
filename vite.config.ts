import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' 로 두면 어디에 올려도(로컬·GitHub Pages) 경로가 깨지지 않아요.
export default defineConfig({
  base: './',
  plugins: [react()],
})
