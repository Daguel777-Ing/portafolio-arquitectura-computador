import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-static-script',
        closeBundle() {
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir) && fs.existsSync(path.resolve(__dirname, 'script.js'))) {
            fs.copyFileSync(
              path.resolve(__dirname, 'script.js'),
              path.resolve(distDir, 'script.js')
            );
          }
          const srcAssetsDir = path.resolve(__dirname, 'assets');
          const distAssetsDir = path.resolve(distDir, 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssetsDir)) {
            fs.mkdirSync(distAssetsDir, { recursive: true });
            for (const entry of fs.readdirSync(srcAssetsDir)) {
              const srcFile = path.resolve(srcAssetsDir, entry);
              if (fs.statSync(srcFile).isFile()) {
                fs.copyFileSync(srcFile, path.resolve(distAssetsDir, entry));
              }
            }
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          sesion1: path.resolve(__dirname, 'sesion1.html'),
          sesion2: path.resolve(__dirname, 'sesion2.html'),
          estudiante: path.resolve(__dirname, 'estudiante.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
