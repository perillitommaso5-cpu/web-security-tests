import { randomUUID } from 'node:crypto'
import { expect, type APIRequestContext } from '@playwright/test'
import { auth, type User } from '../kit/user.js'

/** Adapter for OWASP Juice Shop 20.5.0. Each method is one request to the shop. */
export class Shop {
  constructor(private readonly request: APIRequestContext) {}

  login(email: string, password: string) {
    return this.request.post('/rest/user/login', { data: { email, password } })
  }

  register(data: Record<string, unknown>) {
    return this.request.post('/api/Users', { data })
  }

  /** Creates a new customer with invented data and logs in. */
  async newUser(name: string): Promise<User> {
    const email = `${name}-${randomUUID()}@example.test`
    const password = `Pw-${randomUUID()}`
    const created = await this.register({ email, password, passwordRepeat: password })
    expect(created.status(), 'the customer is created').toBe(201)

    const response = await this.login(email, password)
    expect(response.status(), 'the new customer can log in').toBe(200)
    const { authentication } = await response.json()
    return { email, password, token: authentication.token, basketId: authentication.bid }
  }

  openBasket(user: User, basketId: number) {
    return this.request.get(`/rest/basket/${basketId}`, { headers: auth(user) })
  }

  addToBasket(user: User, basketId: number, productId: number, quantity = 1) {
    return this.request.post('/api/BasketItems', {
      headers: auth(user),
      data: { BasketId: String(basketId), ProductId: productId, quantity },
    })
  }

  homepage() {
    return this.request.get('/')
  }

  search(text: string) {
    return this.request.get('/rest/products/search', { params: { q: text } })
  }

  trackOrder(orderId: string, user?: User) {
    return this.request.get(`/rest/track-order/${orderId}`, { headers: user ? auth(user) : {} })
  }

  reviews(productId: number) {
    return this.request.get(`/rest/products/${productId}/reviews`)
  }

  editReview(user: User, reviewId: string, message: string) {
    return this.request.patch('/rest/products/reviews', {
      headers: auth(user),
      data: { id: reviewId, message },
    })
  }

  renameProduct(productId: number, name: string, user?: User) {
    return this.request.put(`/api/Products/${productId}`, {
      headers: user ? auth(user) : {},
      data: { name },
    })
  }

  changePasswordWithoutCurrent(user: User, newPassword: string) {
    return this.request.get('/rest/user/change-password', {
      headers: auth(user),
      params: { new: newPassword, repeat: newPassword },
    })
  }

  listUsers(user: User) {
    return this.request.get('/api/Users', { headers: auth(user) })
  }

  ftpDirectory() {
    return this.request.get('/ftp/')
  }

  sendFeedbackWithoutCaptcha() {
    return this.request.post('/api/Feedbacks', { data: { rating: 9 } })
  }
}

/** Reads the data inside a JWT without checking it: only to inspect what the shop put there. */
export function readTokenData(token: string): Record<string, unknown> {
  const body = token.split('.')[1]
  const json = Buffer.from(body, 'base64url').toString('utf8')
  return JSON.parse(json).data ?? {}
}
