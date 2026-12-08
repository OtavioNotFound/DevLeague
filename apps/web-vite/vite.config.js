import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
const envDir = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig(({ mode }) => {
  const local = loadEnv(mode, envDir, 'PI_API_');
  return {
    envDir,
    server: {
      proxy: {
        '/api': {
          target:
            process.env.PI_API_PROXY_TARGET ||
            local.PI_API_PROXY_TARGET ||
            'http://127.0.0.1:3001',
          changeOrigin: true
        }
      }
    }
  };
});
