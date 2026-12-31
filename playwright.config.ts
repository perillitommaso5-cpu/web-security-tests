import { defineConfig } from '@playwright/test'
import { localOnly } from './kit/local-only.js'

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: localOnly(process.env.SHOP_URL ?? 'http://localhost:3000') },
})
