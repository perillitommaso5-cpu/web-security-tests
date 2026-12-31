import { expect, test } from './fixtures.js'

const APPLE_JUICE = 1

// A customer must only reach their own data. Each test describes the safe behaviour.
// test.fail() marks a flaw that Juice Shop has on purpose: the test stays green while the
// flaw is there, and turns red the day the app is fixed, so we notice.

test.describe('Access to data', () => {
  test('A1 a customer cannot open the basket of another', async ({ shop, anna, bruno }) => {
    test.fail() // Known issue: no ownership check on a basket.
    await shop.addToBasket(bruno, bruno.basketId, APPLE_JUICE)

    const response = await shop.openBasket(anna, bruno.basketId)
    expect(response.status(), 'opening another basket is refused').toBe(401)
  })

  test('A2 looking up an order needs a login', async ({ shop }) => {
    test.fail() // Known issue: track-order is open to anyone, with no login.
    const response = await shop.trackOrder('any-order-id')
    expect(response.status(), 'an order lookup without login is refused').toBe(401)
  })

  test('A3 a customer cannot edit the review of another', async ({ shop, anna }) => {
    test.fail() // Known issue: any logged-in user can edit any review (forged review).
    const first = (await (await shop.reviews(APPLE_JUICE)).json()).data[0]
    const response = await shop.editReview(anna, first._id, 'Edited by someone who is not the author')
    const result = await response.json()
    expect(result.modified, 'no review of another author is changed').toBe(0)
  })

  test('A4 a visitor who is not logged in cannot change a product', async ({ shop }) => {
    test.fail() // Known issue: the PUT route on products is left open.
    const response = await shop.renameProduct(APPLE_JUICE, 'Hacked Juice')
    expect(response.status(), 'changing a product without login is refused').toBe(401)
  })
})
