import fs from 'node:fs';
import path from 'node:path';

export const WIKI = path.join(import.meta.dirname, '..');
export const REPO = path.join(WIKI, '..');
export const WWW = path.join(REPO, '..', 'www');
export const IMG = path.join(WIKI, 'public', 'img');
const ORIGINAL = path.join(REPO, '..', '_BACKUP original (antes do PTBR+Widescreen)', 'www');
const CHAVE = Buffer.from('d41d8cd98f00b204e9800998ecf8427e', 'hex');

export const lerJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
export const ler = nome => lerJson(path.join(WWW, 'data', nome + '.json'));
export function lerOriginal(nome) {
  const f = path.join(ORIGINAL, 'data', nome + '.json');
  return fs.existsSync(f) ? lerJson(f) : null;
}

export function lerImagem(rel) {
  const solto = path.join(WWW, 'img', rel + '.png');
  if (fs.existsSync(solto)) return fs.readFileSync(solto);
  const b = Buffer.from(fs.readFileSync(path.join(WWW, 'img', rel + '.rpgmvp')).subarray(16));
  for (let i = 0; i < 16; i++) b[i] ^= CHAVE[i];
  return b;
}
export const medidas = png => ({ w: png.readUInt32BE(16), h: png.readUInt32BE(20) });
