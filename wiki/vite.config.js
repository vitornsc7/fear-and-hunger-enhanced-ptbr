import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ isSsrBuild, isPreview }) => ({
  base: process.env.BASE || '/',
  appType: isPreview ? 'mpa' : 'spa', // na prévia, cada página já tem o próprio HTML
  plugins: [react()],
  build: { copyPublicDir: !isSsrBuild },
}));
