import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { laamAquaSitePlugin } from './vite-plugin-site';

export default defineConfig(({ command }) => {
  const envBase = process.env.BASE_PATH;
  const base = envBase
    ? envBase.startsWith('/')
      ? envBase.endsWith('/')
        ? envBase
        : `${envBase}/`
      : `/${envBase}/`
    : command === 'build'
      ? './'
      : '/';

  return {
    base,
    plugins: [tailwindcss(), laamAquaSitePlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          products: path.resolve(__dirname, 'products/index.html'),
          waterFilters: path.resolve(__dirname, 'water-filters/index.html'),
          waterPurifiers: path.resolve(__dirname, 'water-purifiers/index.html'),
          roPlants: path.resolve(__dirname, 'ro-plants/index.html'),
          waterTreatmentPlants: path.resolve(__dirname, 'water-treatment-plants/index.html'),
          services: path.resolve(__dirname, 'services/index.html'),
          about: path.resolve(__dirname, 'about/index.html'),
          contact: path.resolve(__dirname, 'contact/index.html'),
          privacyPolicy: path.resolve(__dirname, 'privacy-policy/index.html'),
          notFound: path.resolve(__dirname, '404.html'),
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
