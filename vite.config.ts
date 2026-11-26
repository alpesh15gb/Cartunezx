import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const magentoProxy = {
  '/graphql': {
    target: 'https://shop.cartunez.in',
    changeOrigin: true,
    secure: true,
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: magentoProxy,
  },
  preview: {
    proxy: magentoProxy,
  },
})
