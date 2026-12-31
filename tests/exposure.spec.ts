import { expect, test } from './fixtures.js'
import { readTokenData } from '../juice-shop/shop.js'

test.describe('Too much data given out', () => {
  test('D1 the login token holds nothing about the password', async ({ anna }) => {
    test.fail() // Known issue: the login token carries the password hash and more.
    const data = readTokenData(anna.token)
    expect(Object.keys(data), 'the token has no password field').not.toContain('password')
  })

  test('D2 a customer cannot read the list of all users', async ({ shop, anna }) => {
    test.fail() // Known issue: a normal customer can read the whole user list.
    const response = await shop.listUsers(anna)
    expect(response.status(), 'the user list is for admins only').toBe(401)
  })

  test('D3 the internal file folder is not shown to a visitor', async ({ shop }) => {
    test.fail() // Known issue: the internal file folder is listed to anyone.
    const response = await shop.ftpDirectory()
    expect(response.status(), 'the ftp folder listing is not public').not.toBe(200)
  })

  test('D4 a bad request gives a plain error, with no technical details', async ({ shop }) => {
    test.fail() // Known issue: errors return a full page with the internal message and stack.
    const response = await shop.sendFeedbackWithoutCaptcha()
    const body = await response.text()
    expect(body, 'no internal error title is leaked').not.toContain('<title>Error')
    expect(body, 'no stack trace is leaked').not.toMatch(/\n\s+at /)
  })
})
