import { defineConfig } from 'vite'
export default defineConfig({
  build: {
    rollupOptions: {
      input: [
        'index.html',
        'gate-pyqs/index.html',
        'tg-eapcet/index.html',
        'sql/index.html',
        'interview-questions/index.html',
        'confidence/index.html',
      ],
    },
  },
})
