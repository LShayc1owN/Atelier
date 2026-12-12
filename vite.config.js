import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  // The library keeps its client boundary. The demo is a client-only application.
  plugins: [{
    name: 'atelier-demo-client',
    enforce: 'pre',
    transform(source, id) {
      if (/\/src\/[^/]+\.tsx?$/.test(id)) return source.replace(/^'use client'/, '')
    }
  }],
  build: {
    outDir: 'showcase',
    assetsInlineLimit: 64000,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } }
  }
})
