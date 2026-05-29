export function money(value?: number | string | null) {
  return Number(value ?? 0).toFixed(2)
}

export function signedQuantity(value: number) {
  return value > 0 ? `+${value}` : `${value}`
}

export function today() {
  return new Date().toISOString().slice(0, 10)
}

export function monthStart() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
}
