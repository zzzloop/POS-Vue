<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { inventoryApi, categoryApi } from '../api'
import type { Category, StockInScanRequest, StockMovement } from '../types/api'
import { money, signedQuantity } from '../utils/format'

const mode = ref<'single' | 'bulk'>('single')
const loading = ref(false)
const movementsLoading = ref(false)
const categories = ref<Category[]>([])
const movements = ref<StockMovement[]>([])
const bulkItems = ref<StockInScanRequest[]>([])
const inputRef = ref()

const form = reactive<StockInScanRequest>({
  barcode: '',
  quantity: 1,
  purchasePrice: 0,
  suggestedRetailPrice: 0,
  supplierName: '',
  operatorName: '老板',
  remark: '',
  unit: '件',
  minStock: 5,
})

function resetProductFields() {
  form.barcode = ''
  form.name = ''
  form.specification = ''
  form.purchasePrice = 0
  form.suggestedRetailPrice = 0
  form.quantity = 1
  form.minStock = 5
}

async function loadBaseData() {
  categories.value = await categoryApi.list()
  await loadMovements()
}

async function loadMovements() {
  movementsLoading.value = true
  try {
    movements.value = await inventoryApi.movements(50)
  } finally {
    movementsLoading.value = false
  }
}

function addBulkItem() {
  if (!form.barcode) {
    ElMessage.warning('请先输入条码')
    return
  }
  bulkItems.value.unshift({ ...form })
  resetProductFields()
  inputRef.value?.focus?.()
}

async function submitSingle() {
  if (!form.barcode) {
    ElMessage.warning('请先输入条码')
    return
  }
  loading.value = true
  try {
    const result = await inventoryApi.scanStockIn({ ...form })
    ElMessage.success(`${result.product.name} 入库成功，库存 ${result.beforeStock} -> ${result.afterStock}`)
    resetProductFields()
    await loadMovements()
  } finally {
    loading.value = false
    inputRef.value?.focus?.()
  }
}

async function submitBulk() {
  if (!bulkItems.value.length) {
    ElMessage.warning('批量入库列表为空')
    return
  }
  loading.value = true
  try {
    await inventoryApi.bulkStockIn({
      supplierName: form.supplierName,
      operatorName: form.operatorName,
      remark: form.remark,
      items: bulkItems.value,
    })
    ElMessage.success('批量入库成功')
    bulkItems.value = []
    await loadMovements()
  } finally {
    loading.value = false
  }
}

onMounted(loadBaseData)
</script>

<template>
  <div class="page-grid">
    <section class="panel">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-radio-group v-model="mode">
            <el-radio-button label="single">单件扫码入库</el-radio-button>
            <el-radio-button label="bulk">批量入库单</el-radio-button>
          </el-radio-group>
        </div>
        <div class="toolbar-right">
          <el-input v-model="form.supplierName" placeholder="供应商" style="width: 160px" />
          <el-input v-model="form.operatorName" placeholder="操作人" style="width: 120px" />
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-title"><h2>商品入库信息</h2><span class="muted">新商品第一次入库需补全名称和价格</span></div>
      <el-form label-width="86px">
        <el-row :gutter="12">
          <el-col :xs="24" :md="8"><el-form-item label="条码"><el-input ref="inputRef" v-model="form.barcode" autofocus placeholder="扫码后回车" @keyup.enter="mode === 'single' ? submitSingle() : addBulkItem()" /></el-form-item></el-col>
          <el-col :xs="24" :md="8"><el-form-item label="商品名"><el-input v-model="form.name" placeholder="已有商品可不填" /></el-form-item></el-col>
          <el-col :xs="24" :md="8"><el-form-item label="分类"><el-select v-model="form.categoryId" clearable style="width: 100%"><el-option v-for="item in categories" :key="item.id" :label="item.name" :value="item.id" /></el-select></el-form-item></el-col>
          <el-col :xs="24" :md="6"><el-form-item label="规格"><el-input v-model="form.specification" placeholder="如 550ml" /></el-form-item></el-col>
          <el-col :xs="24" :md="6"><el-form-item label="单位"><el-input v-model="form.unit" /></el-form-item></el-col>
          <el-col :xs="24" :md="6"><el-form-item label="数量"><el-input-number v-model="form.quantity" :min="1" style="width: 100%" /></el-form-item></el-col>
          <el-col :xs="24" :md="6"><el-form-item label="最低库存"><el-input-number v-model="form.minStock" :min="0" style="width: 100%" /></el-form-item></el-col>
          <el-col :xs="24" :md="8"><el-form-item label="进货价"><el-input-number v-model="form.purchasePrice" :min="0" :precision="2" style="width: 100%" /></el-form-item></el-col>
          <el-col :xs="24" :md="8"><el-form-item label="建议售价"><el-input-number v-model="form.suggestedRetailPrice" :min="0" :precision="2" style="width: 100%" /></el-form-item></el-col>
          <el-col :xs="24" :md="8"><el-form-item label="备注"><el-input v-model="form.remark" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <div class="toolbar">
        <span class="muted">扫码枪输入条码后回车即可执行当前模式</span>
        <div class="toolbar-right">
          <el-button v-if="mode === 'bulk'" @click="addBulkItem">加入批量单</el-button>
          <el-button v-if="mode === 'bulk'" type="success" :loading="loading" @click="submitBulk">提交批量入库</el-button>
          <el-button v-else type="primary" :loading="loading" @click="submitSingle">确认入库</el-button>
        </div>
      </div>
    </section>

    <section v-if="mode === 'bulk'" class="panel">
      <div class="panel-title"><h2>批量入库列表</h2><el-button @click="bulkItems = []">清空</el-button></div>
      <el-table :data="bulkItems" border empty-text="还没有加入商品">
        <el-table-column prop="barcode" label="条码" min-width="150" />
        <el-table-column prop="name" label="商品名" min-width="150" />
        <el-table-column prop="quantity" label="数量" width="90" />
        <el-table-column label="进货价" width="110"><template #default="{ row }">¥{{ money(row.purchasePrice) }}</template></el-table-column>
        <el-table-column label="建议售价" width="110"><template #default="{ row }">¥{{ money(row.suggestedRetailPrice) }}</template></el-table-column>
      </el-table>
    </section>

    <section class="panel">
      <div class="panel-title"><h2>最近库存流水</h2><el-button :loading="movementsLoading" @click="loadMovements">刷新</el-button></div>
      <el-table :data="movements" border height="330">
        <el-table-column prop="createdAt" label="时间" min-width="160" />
        <el-table-column prop="productName" label="商品" min-width="160" />
        <el-table-column prop="barcode" label="条码" min-width="140" />
        <el-table-column label="变化" width="90"><template #default="{ row }"><span :class="row.quantityChange > 0 ? 'success' : 'danger'">{{ signedQuantity(row.quantityChange) }}</span></template></el-table-column>
        <el-table-column prop="stockAfter" label="库存后" width="90" />
        <el-table-column label="单价" width="100"><template #default="{ row }">¥{{ money(row.unitPrice || row.unitCost) }}</template></el-table-column>
        <el-table-column prop="remark" label="备注" min-width="160" />
      </el-table>
    </section>
  </div>
</template>
