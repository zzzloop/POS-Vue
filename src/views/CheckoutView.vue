<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Trash2 } from 'lucide-vue-next'
import { saleApi } from '../api'
import { useCartStore } from '../stores/cart'
import type { PaymentMethod, SaleOrderResponse } from '../types/api'
import { money } from '../utils/format'

const cart = useCartStore()
const barcode = ref('')
const inputRef = ref()
const loading = ref(false)
const checkoutLoading = ref(false)
const paymentMethod = ref<PaymentMethod>('CASH')
const operatorName = ref('老板')
const customerName = ref('')
const remark = ref('')
const lastOrder = ref<SaleOrderResponse>()

const paymentOptions: Array<{ label: string; value: PaymentMethod }> = [
  { label: '现金', value: 'CASH' },
  { label: '微信', value: 'WECHAT' },
  { label: '支付宝', value: 'ALIPAY' },
  { label: '银行卡', value: 'BANK_CARD' },
  { label: '赊账', value: 'CREDIT' },
  { label: '其他', value: 'OTHER' },
]

function focusInput() {
  nextTick(() => inputRef.value?.focus?.())
}

async function scanBarcode() {
  const code = barcode.value.trim()
  if (!code) return
  loading.value = true
  try {
    const result = await saleApi.scan(code, 1)
    cart.addProduct(result.product, result.defaultUnitPrice, result.warning)
    if (result.warning) ElMessage.warning(result.warning)
    barcode.value = ''
  } finally {
    loading.value = false
    focusInput()
  }
}

async function checkout() {
  if (!cart.items.length) {
    ElMessage.warning('购物车为空')
    focusInput()
    return
  }
  await ElMessageBox.confirm(`确认结账 ${cart.totalQuantity} 件，合计 ¥${money(cart.totalAmount)}？`, '结账确认', {
    type: 'warning',
  })
  checkoutLoading.value = true
  try {
    lastOrder.value = await saleApi.checkout({
      paymentMethod: paymentMethod.value,
      operatorName: operatorName.value,
      customerName: customerName.value,
      remark: remark.value,
      items: cart.items.map((item) => ({
        barcode: item.product.barcode,
        quantity: item.quantity,
        actualUnitPrice: item.actualUnitPrice,
        remark: item.remark,
      })),
    })
    ElMessage.success(`结账成功：${lastOrder.value.orderNo}`)
    cart.clear()
    customerName.value = ''
    remark.value = ''
  } finally {
    checkoutLoading.value = false
    focusInput()
  }
}

focusInput()
</script>

<template>
  <div class="page-grid">
    <section class="panel">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input
            ref="inputRef"
            v-model="barcode"
            class="scan-input"
            size="large"
            clearable
            autofocus
            placeholder="扫描或输入商品条码后回车"
            :disabled="loading"
            @keyup.enter="scanBarcode"
          />
          <el-button type="primary" size="large" :loading="loading" @click="scanBarcode">加入购物车</el-button>
        </div>
        <div class="toolbar-right">
          <el-input v-model="operatorName" placeholder="收银员" style="width: 120px" />
          <el-select v-model="paymentMethod" style="width: 120px">
            <el-option v-for="item in paymentOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
      </div>
    </section>

    <section class="summary-strip">
      <div class="summary-item"><span>件数</span><strong>{{ cart.totalQuantity }}</strong></div>
      <div class="summary-item"><span>应收金额</span><strong>¥{{ money(cart.totalAmount) }}</strong></div>
      <div class="summary-item"><span>预估毛利</span><strong>¥{{ money(cart.estimatedProfit) }}</strong></div>
      <div class="summary-item"><span>商品行数</span><strong>{{ cart.items.length }}</strong></div>
    </section>

    <section class="panel">
      <div class="panel-title">
        <h2>购物车</h2>
        <el-button :disabled="!cart.items.length" @click="cart.clear()">清空</el-button>
      </div>
      <el-table :data="cart.items" border height="430" empty-text="扫描商品后会显示在这里">
        <el-table-column label="商品" min-width="210">
          <template #default="{ row }">
            <strong>{{ row.product.name }}</strong>
            <div class="muted">{{ row.product.barcode }} / 库存 {{ row.product.currentStock }} {{ row.product.unit }}</div>
            <el-tag v-if="row.warning" type="warning" size="small">{{ row.warning }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="150">
          <template #default="{ row }">
            <el-input-number v-model="row.quantity" :min="1" :max="999" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="默认售价" width="110">
          <template #default="{ row }">¥{{ money(row.product.suggestedRetailPrice) }}</template>
        </el-table-column>
        <el-table-column label="实际售价" width="160">
          <template #default="{ row }">
            <el-input-number v-model="row.actualUnitPrice" :min="0" :precision="2" :step="0.5" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="小计" width="120">
          <template #default="{ row }"><span class="amount">¥{{ money(row.quantity * row.actualUnitPrice) }}</span></template>
        </el-table-column>
        <el-table-column label="操作" width="90" align="center">
          <template #default="{ row }">
            <el-button circle @click="cart.remove(row.product.barcode)"><Trash2 :size="16" /></el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <section class="panel">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input v-model="customerName" placeholder="顾客名，可不填" style="width: 180px" />
          <el-input v-model="remark" placeholder="订单备注，可不填" style="width: 300px" />
        </div>
        <el-button type="success" size="large" :loading="checkoutLoading" @click="checkout">确认结账</el-button>
      </div>
      <p v-if="lastOrder" class="muted">上次结账：{{ lastOrder.orderNo }}，金额 ¥{{ money(lastOrder.totalAmount) }}</p>
    </section>
  </div>
</template>
