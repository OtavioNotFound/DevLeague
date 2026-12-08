import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({ envDir: fileURLToPath(new URL('.', import.meta.url)), server: { proxy: { '/api': { target: process.env.PI_API_PROXY_TARGET || 'http://127.0.0.1:3001', changeOrigin: true } } } });
