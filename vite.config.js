import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const isDevBuild = mode === 'development'

  return {
    plugins: [vue(), tailwindcss()],
    base: './',
    build: {
      sourcemap: isDevBuild,
      minify: isDevBuild ? false : 'esbuild',
      
      target: 'es2020',
      cssMinify: !isDevBuild,
      rollupOptions: {
        output: {
          
          manualChunks: undefined
        }
      }
    },
    esbuild: {
      
      legalComments: isDevBuild ? 'inline' : 'none',
      drop: isDevBuild ? [] : ['console', 'debugger']
    }
  }
})
