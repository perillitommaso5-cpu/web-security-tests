import { test as base } from '@playwright/test'
import { Shop } from '../juice-shop/shop.js'
import type { User } from '../kit/user.js'

export const test = base.extend<{ shop: Shop; anna: User; bruno: User }>({
  shop: async ({ request }, use) => use(new Shop(request)),
  anna: async ({ shop }, use) => use(await shop.newUser('anna')),
  bruno: async ({ shop }, use) => use(await shop.newUser('bruno')),
})

export { expect } from '@playwright/test'
