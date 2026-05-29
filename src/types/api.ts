export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}

export interface Category {
  id: number
  name: string
  description?: string
  createdAt?: string
  updatedAt?: string
}

export interface Product {
  id: number
  barcode: string
  name: string
  categoryId?: number
  categoryName?: string
  specification?: string
  unit: string
  purchasePrice: number
  suggestedRetailPrice: number
  currentStock: number
  minStock: number
  active: boolean
  createdAt?: string
  updatedAt?: string
}

export interface ProductRequest {
  barcode: string
  name: string
  categoryId?: number
  specification?: string
  unit?: string
  purchasePrice: number
  suggestedRetailPrice: number
  currentStock: number
  minStock: number
  active: boolean
}

export interface ProductSearchResponse {
  items: Product[]
  total: number
  page: number
  size: number
}

export type PaymentMethod = 'CASH' | 'WECHAT' | 'ALIPAY' | 'BANK_CARD' | 'CREDIT' | 'OTHER'

export interface SaleScanResponse {
  product: Product
  suggestedQuantity: number
  defaultUnitPrice: number
  lowStockAfterAdd: boolean
  warning?: string
}

export interface CheckoutRequest {
  paymentMethod: PaymentMethod
  operatorName?: string
  customerName?: string
  remark?: string
  items: Array<{
    barcode: string
    quantity: number
    actualUnitPrice?: number
    remark?: string
  }>
}

export interface SaleOrderResponse {
  id: number
  orderNo: string
  paymentMethod: PaymentMethod
  operatorName?: string
  customerName?: string
  totalAmount: number
  grossProfit: number
  remark?: string
  createdAt: string
}

export interface StockInScanRequest {
  barcode: string
  name?: string
  categoryId?: number
  specification?: string
  unit?: string
  purchasePrice?: number
  suggestedRetailPrice?: number
  quantity?: number
  minStock?: number
  supplierName?: string
  operatorName?: string
  remark?: string
}

export interface BulkStockInRequest {
  supplierName?: string
  operatorName?: string
  remark?: string
  items: StockInScanRequest[]
}

export interface StockInResponse {
  product: Product
  beforeStock: number
  addedQuantity: number
  afterStock: number
  purchaseId: number
}

export interface StockMovement {
  id: number
  productId: number
  barcode: string
  productName: string
  movementType: 'STOCK_IN' | 'SALE' | 'ADJUSTMENT' | 'RETURN'
  quantityChange: number
  stockAfter: number
  unitCost?: number
  unitPrice?: number
  referenceNo?: string
  operatorName?: string
  remark?: string
  createdAt: string
}

export interface MetricCard {
  monthlyPurchaseAmount: number
  monthlyPurchaseQuantity: number
  monthlySalesAmount: number
  monthlyGrossProfit: number
  monthlyOrderCount: number
  lowStockProductCount: number
}

export interface ChartPoint {
  label: string
  amount: number
  quantity: number
}

export interface DashboardResponse {
  startDate: string
  endDate: string
  metrics: MetricCard
  dailySales: ChartPoint[]
  topProducts: ChartPoint[]
  categorySales: ChartPoint[]
  lowStockProducts: Product[]
}

export interface AiSuggestionRequest {
  startDate?: string
  endDate?: string
  apiKey?: string
  extraQuestion?: string
}

export interface AiSuggestionResponse {
  aiCalled: boolean
  model: string
  prompt: string
  suggestion: string
}

export interface HealthResponse {
  status: string
  database: string
}
