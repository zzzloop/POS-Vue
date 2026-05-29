import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Product } from '../types/api'

export interface CartItem {
  product: Product
  quantity: number
  actualUnitPrice: number
  remark?: string
  warning?: string
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const totalQuantity = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const totalAmount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity * Number(item.actualUnitPrice || 0), 0),
  )
  const estimatedProfit = computed(() =>
    items.value.reduce(
      (sum, item) => sum + item.quantity * (Number(item.actualUnitPrice || 0) - Number(item.product.purchasePrice || 0)),
      0,
    ),
  )

  function addProduct(product: Product, price: number, warning?: string) {
    const existing = items.value.find((item) => item.product.barcode === product.barcode)
    if (existing) {
      existing.quantity += 1
      existing.warning = warning
      return
    }
    items.value.unshift({ product, quantity: 1, actualUnitPrice: Number(price || product.suggestedRetailPrice), warning })
  }

  function remove(barcode: string) {
    items.value = items.value.filter((item) => item.product.barcode !== barcode)
  }

  function clear() {
    items.value = []
  }

  return { items, totalQuantity, totalAmount, estimatedProfit, addProduct, remove, clear }
})
