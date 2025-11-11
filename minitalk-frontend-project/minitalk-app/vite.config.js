import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  define: {
    global: "window", // 🔥 Fix lỗi global is not defined cho sockjs-client
  },
})