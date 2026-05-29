import { apiClient } from './client'
import type {
  AiSuggestionRequest,
  AiSuggestionResponse,
  BulkStockInRequest,
  Category,
  CheckoutRequest,
  DashboardResponse,
  HealthResponse,
  Product,
  ProductRequest,
  ProductSearchResponse,
  SaleOrderResponse,
  SaleScanResponse,
  StockInResponse,
  StockInScanRequest,
  StockMovement,
} from '../types/api'

export const healthApi = {
  get: () => apiClient.get<never, HealthResponse>('/health'),
}

export const categoryApi = {
  list: () => apiClient.get<never, Category[]>('/categories'),
  create: (data: Pick<Category, 'name' | 'description'>) => apiClient.post<never, Category>('/categories', data),
  update: (id: number, data: Pick<Category, 'name' | 'description'>) =>
    apiClient.put<never, Category>(`/categories/${id}`, data),
  remove: (id: number) => apiClient.delete<never, void>(`/categories/${id}`),
}

export const productApi = {
  search: (params: {
    q?: string
    categoryId?: number
    lowStock?: boolean
    active?: boolean
    page?: number
    size?: number
  }) => apiClient.get<never, ProductSearchResponse>('/products', { params }),
  get: (id: number) => apiClient.get<never, Product>(`/products/${id}`),
  getByBarcode: (barcode: string) => apiClient.get<never, Product>(`/products/barcode/${barcode}`),
  create: (data: ProductRequest) => apiClient.post<never, Product>('/products', data),
  update: (id: number, data: ProductRequest) => apiClient.put<never, Product>(`/products/${id}`, data),
}

export const inventoryApi = {
  scanStockIn: (data: StockInScanRequest) => apiClient.post<never, StockInResponse>('/inventory/stock-in/scan', data),
  bulkStockIn: (data: BulkStockInRequest) => apiClient.post<never, StockInResponse[]>('/inventory/stock-in/bulk', data),
  movements: (limit = 50) => apiClient.get<never, StockMovement[]>('/inventory/movements', { params: { limit } }),
}

export const saleApi = {
  scan: (barcode: string, quantity = 1) =>
    apiClient.get<never, SaleScanResponse>('/sales/scan', { params: { barcode, quantity } }),
  checkout: (data: CheckoutRequest) => apiClient.post<never, SaleOrderResponse>('/sales/checkout', data),
  recent: (limit = 30) => apiClient.get<never, SaleOrderResponse[]>('/sales/recent', { params: { limit } }),
}

export const analyticsApi = {
  dashboard: (params?: { startDate?: string; endDate?: string }) =>
    apiClient.get<never, DashboardResponse>('/analytics/dashboard', { params }),
}

export const aiApi = {
  suggestions: (data: AiSuggestionRequest) =>
    apiClient.post<never, AiSuggestionResponse>('/ai/suggestions', data, { timeout: 120000 }),
}
