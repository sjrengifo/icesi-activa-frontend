import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // TailwindCSS v4 se integra como plugin Vite oficial. Compila las
  // utilidades usadas en `.tsx`/`.ts` y respeta los tokens declarados
  // en `@theme` dentro de src/styles/base.css.
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/ws': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
