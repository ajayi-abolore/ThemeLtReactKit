import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import lifetechReact from '@lifetechocms/react/vite';

export default defineConfig(() => ({
  plugins: [
    react(),

    lifetechReact({
      themeName: 'ThemeRjStoryPress',
      layoutsDirectory: 'src/Layouts',
      viewsDirectory: 'src/Views'
    })
  ],

  base: './',

  server: {
    port: 5173,
    proxy: {
      '/backend': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: path =>
          path.replace(/^\/backend/, '/testpackreact/api/v1/v2')
      }
    }
  }
}));