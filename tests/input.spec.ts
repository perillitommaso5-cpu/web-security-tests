import { expect, test } from './fixtures.js'

test.describe('Data written in fields', () => {
  test('C1 a database command in the email field does not log you in', async ({ shop }) => {
    test.fail() // Known issue: the email field is put straight into a database query (SQL injection).
    const response = await shop.login("' OR 1=1--", 'anything')
    expect(response.status(), 'an injection string is treated as a wrong login').toBe(401)
  })

  test('C2 code typed in search is shown as text, not run', async ({ page }) => {
    test.fail() // Known issue (DOM XSS): the search text is put into the page as HTML.
    let dialogFired = false
    page.on('dialog', (dialog) => { dialogFired = true; void dialog.dismiss() })

    const payload = '<iframe src="javascript:alert(`xss`)">'
    await page.goto('/#/search?q=' + encodeURIComponent(payload), { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)

    const injectedFrames = await page.locator('iframe[src^="javascript"]').count()
    expect(injectedFrames, 'no script element is injected').toBe(0)
    expect(dialogFired, 'no pop-up appears').toBe(false)
  })

  test('C3 a new user cannot make themselves an admin', async ({ shop }) => {
    test.fail() // Known issue: a new user can set their own role to admin.
    const response = await shop.register({
      email: `role-${Date.now()}@example.test`,
      password: 'Pw-123456',
      passwordRepeat: 'Pw-123456',
      role: 'admin',
    })
    const { data } = await response.json()
    expect(data.role, 'the account is a normal customer').toBe('customer')
  })

  test('C4 a negative quantity in the basket is refused', async ({ shop, anna }) => {
    test.fail() // Known issue: a negative quantity is accepted.
    const response = await shop.addToBasket(anna, anna.basketId, 2, -50)
    expect(response.status(), 'a negative quantity is refused').toBe(400)
  })
})
