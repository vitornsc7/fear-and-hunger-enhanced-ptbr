import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function medir(arquivo) {
  const b = fs.readFileSync(arquivo), tipo = b.toString('latin1', 12, 16);
  if (tipo === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (tipo === 'VP8L') return [(b.readUInt32LE(21) & 0x3fff) + 1, ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1];
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

function tamanhos() {
  const ID = 'virtual:tamanhos', pasta = path.join(import.meta.dirname, 'public/img');
  return {
    name: 'tamanhos',
    resolveId: id => (id === ID ? '\0' + ID : undefined),
    load(id) {
      if (id !== '\0' + ID) return;
      const lista = fs.readdirSync(pasta, { recursive: true }).filter(f => f.endsWith('.webp'));
      return 'export default ' + JSON.stringify(Object.fromEntries(lista.map(f => [f.replaceAll('\\', '/').slice(0, -5), medir(path.join(pasta, f))])));
    },
  };
}

export default defineConfig(({ isSsrBuild, isPreview }) => ({
  base: process.env.BASE || '/',
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), tamanhos()],
  build: { copyPublicDir: !isSsrBuild },
}));
