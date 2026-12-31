const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]'])

/** Returns the address only if it is on this computer. Any other address stops the run. */
export function localOnly(address: string): string {
  const { hostname } = new URL(address)
  if (!LOCAL.has(hostname)) {
    throw new Error(`These tests run only against your own local copy, not against "${hostname}".`)
  }
  return address
}
