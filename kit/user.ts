/** What the tests need from an app. Write one adapter for each app you test. */
export interface User {
  email: string
  password: string
  token: string
  basketId: number
}

export const auth = (user: User) => ({ Authorization: `Bearer ${user.token}` })
