import { expect, test } from './fixtures.js'

// Security headers that ZAP also looks at. Here we check them with a precise rule.
// A missing or weak header is a flaw: the test describes the safe value and is marked
// test.fail(). Two headers that Juice Shop does send are real protections and pass.

test.describe('Security headers', () => {
  test('E1 the pages send a Content-Security-Policy header', async ({ shop }) => {
    test.fail() // Known issue: no CSP header is set.
    const headers = (await shop.homepage()).headers()
    expect(headers['content-security-policy'], 'a CSP header is present').toBeDefined()
  })

  test('E2 cross-domain access is not open to everyone', async ({ shop }) => {
    test.fail() // Known issue: Access-Control-Allow-Origin is "*".
    const headers = (await shop.homepage()).headers()
    expect(headers['access-control-allow-origin'], 'the origin is not a wildcard').not.toBe('*')
  })

  test('E3 the browser is told not to guess the file type', async ({ shop }) => {
    const headers = (await shop.homepage()).headers()
    // A real protection in Juice Shop, so this passes.
    expect(headers['x-content-type-options'], 'nosniff is set').toBe('nosniff')
  })

  test('E4 the pages cannot be framed by another site', async ({ shop }) => {
    const headers = (await shop.homepage()).headers()
    // A real protection in Juice Shop, so this passes.
    expect(headers['x-frame-options'], 'framing is restricted').toBeDefined()
  })
})
