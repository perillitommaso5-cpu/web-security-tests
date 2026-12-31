import { expect, test } from './fixtures.js'
import { localOnly } from '../kit/local-only.js'

const APPLE_JUICE = 1

test.describe('Controls: the shop works', () => {
  test('K1 a customer sees their own basket', async ({ shop, anna }) => {
    expect((await shop.addToBasket(anna, anna.basketId, APPLE_JUICE)).status()).toBe(200)

    const response = await shop.openBasket(anna, anna.basketId)
    expect(response.status()).toBe(200)
    const { data } = await response.json()
    expect(data.id).toBe(anna.basketId)
    expect(data.Products.map((product: { id: number }) => product.id)).toEqual([APPLE_JUICE])
  })

  test('K2 the right password works, the wrong one does not', async ({ shop, anna }) => {
    expect((await shop.login(anna.email, anna.password)).status()).toBe(200)
    expect((await shop.login(anna.email, 'not-the-password')).status()).toBe(401)
  })

  test('K3 a normal search finds products', async ({ shop }) => {
    const response = await shop.search('Juice')
    expect(response.status()).toBe(200)
    const { data } = await response.json()
    expect(data.length, 'the search returns products').toBeGreaterThan(0)
    const names = data.map((product: { name: string }) => product.name)
    expect(names.some((name: string) => /Juice/i.test(name)), 'a product name matches').toBe(true)
  })

  test('K4 a customer cannot add a product to the basket of another', async ({ shop, anna, bruno }) => {
    expect((await shop.addToBasket(anna, bruno.basketId, APPLE_JUICE)).status()).toBe(401)

    const { data } = await (await shop.openBasket(bruno, bruno.basketId)).json()
    expect(data.Products).toEqual([])
  })
})

test('the tests refuse any address that is not local', () => {
  expect(localOnly('http://localhost:3000')).toBe('http://localhost:3000')
  expect(() => localOnly('https://example.com')).toThrow('only against your own local copy')
  expect(() => localOnly('http://localhost.example.com')).toThrow('only against your own local copy')
})
