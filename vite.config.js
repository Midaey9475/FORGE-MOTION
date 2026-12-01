import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // The "devtools" option was removed on purpose: it adds the floating Vite icon
  // (bottom-left of the page) that shows "Unauthorized" when hovered.
  // tailwindcss() switches Tailwind on
  plugins: [react(), tailwindcss()],
})
