import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    copyPublicDir: false,
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: {
      entry: path.resolve(process.cwd(), 'src/engine/standalone.ts'),
      name: 'WebFlowEngine',
      formats: ['es'],
      fileName: () => 'webflow-engine.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
