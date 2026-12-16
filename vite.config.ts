import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

import { loadEnv } from 'vite'
import { approvedKey, origin } from './src/auth/config'

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'])
  const key = await approvedKey(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
  return {
    envPrefix: [],
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(key ? origin : ''),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(key ?? ''),
    },
    plugins: [react(), tailwind()],
    test: { environment: 'jsdom', include: ['tests/**/*.test.tsx', 'tests/auth/**/*.test.ts', 'tests/useCases/**/*.test.ts',
      'tests/managerReview/**/*.test.{ts,tsx}'] },
  }
})
