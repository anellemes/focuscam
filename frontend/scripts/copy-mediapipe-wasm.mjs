#!/usr/bin/env node
// Copies the MediaPipe Tasks Vision WASM runtime out of node_modules into
// public/mediapipe/wasm, so Vite serves it locally instead of the app
// depending on an external CDN for the WASM binary at runtime. Runs
// automatically after `npm install` (see package.json "postinstall").
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = join(__dirname, '..', 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const dest = join(__dirname, '..', 'public', 'mediapipe', 'wasm');

if (!existsSync(src)) {
  console.warn('[copy-mediapipe-wasm] @mediapipe/tasks-vision not installed yet, skipping.');
  process.exit(0);
}

mkdirSync(dest, { recursive: true });
cpSync(src, dest, { recursive: true });
console.log(`[copy-mediapipe-wasm] Copied WASM runtime to ${dest}`);
