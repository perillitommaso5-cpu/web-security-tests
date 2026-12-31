import { expect, test } from './fixtures.js'

test.describe('Login and session', () => {
  test('B1 changing the password needs the current one', async ({ shop, anna }) => {
    test.fail() // Known issue: the current password is not asked for.
    const response = await shop.changePasswordWithoutCurrent(anna, 'Brand-New-Pw-123456')
    expect(response.status(), 'a change without the current password is refused').toBe(401)
  })

  test('B2 the old session stops working after a password change', async ({ shop, anna }) => {
    test.fail() // Known issue: the old session (token) stays valid after a password change.
    const oldToken = anna.token
    await shop.changePasswordWithoutCurrent(anna, 'Brand-New-Pw-123456')

    const response = await shop.openBasket({ ...anna, token: oldToken }, anna.basketId)
    expect(response.status(), 'the old token is no longer accepted').toBe(401)
  })

  test('B3 many wrong logins get slowed down or blocked', async ({ shop, anna }) => {
    test.fail() // Known issue: no rate limit on login, so a password can be guessed endlessly.
    const codes: number[] = []
    for (let i = 0; i < 12; i++) {
      codes.push((await shop.login(anna.email, 'wrong-password')).status())
    }
    expect(codes, 'the server throttles repeated wrong logins').toContain(429)
  })

  test('B4 a token with a broken signature is refused', async ({ shop, anna }) => {
    const tampered = { ...anna, token: anna.token.slice(0, -3) + 'AAA' }
    const response = await shop.openBasket(tampered, anna.basketId)
    // This is a real protection in Juice Shop, so the test passes normally.
    expect(response.status(), 'a tampered token is refused').toBe(401)
  })
})
