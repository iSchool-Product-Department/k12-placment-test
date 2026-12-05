import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The Supabase service key reaches only the local dev server (npm run dev), never a build.
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // A live site without Supabase would keep results only in each student's browser.
  if (command === 'build' && !(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY)) throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY before building.')
  return {
  base: '/', // real paths (/admin, /content/bank) need absolute asset links
  plugins: [react(), tailwindcss()],
  define: { __ADMIN_KEY__: JSON.stringify(command === 'serve' ? env.SUPABASE_SERVICE_KEY || null : null) },
  }
})
