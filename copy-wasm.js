// Script to copy sql.js WASM file to public directory
import { copyFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const wasmSource = join(__dirname, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
const publicDir = join(__dirname, 'public');
const wasmDest = join(publicDir, 'sql-wasm.wasm');

if (existsSync(wasmSource)) {
  try {
    if (!existsSync(publicDir)) {
      mkdirSync(publicDir, { recursive: true });
    }
    copyFileSync(wasmSource, wasmDest);
    console.log('✓ Copied sql-wasm.wasm to public/');
  } catch (e) {
    console.error('Failed to copy WASM file:', e.message);
    process.exit(1);
  }
} else {
  console.warn('WASM source not found at:', wasmSource);
  console.warn('Make sure sql.js is installed: npm install');
}
