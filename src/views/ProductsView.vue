<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { categoryApi, productApi } from '../api'
import type { Category, Product, ProductRequest } from '../types/api'
import { money } from '../utils/format'

const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const editingId = ref<number>()
const categories = ref<Category[]>([])
const products = ref<Product[]>([])
const total = ref(0)

const query = reactive({
  q: '',
  categoryId: undefined as number | undefined,
  lowStock: false,
  active: undefined as boolean | undefined,
  page: 0,
  size: 20,
})

const form = reactive<ProductRequest>({
  barcode: '',
  name: '',
  categoryId: undefined,
  specification: '',
  unit: '件',
  purchasePrice: 0,
  suggestedRetailPrice: 0,
  currentStock: 0,
  minStock: 5,
  active: true,
})

function resetForm() {
  editingId.value = undefined
  Object.assign(form, {
    barcode: '',
    name: '',
    categoryId: undefined,
    specification: '',
    unit: '件',
    purchasePrice: 0,
    suggestedRetailPrice: 0,
    currentStock: 0,
    minStock: 5,
    active: true,
  })
}

async function loadProducts() {
  loading.value = true
  try {
    const result = await productApi.search(query)
    products.value = result.items
    total.value = result.total
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  categories.value = await categoryApi.list()
}

function openCreate() {
  resetForm()
  dialogVisible.value = true
}

function openEdit(row: Product) {
  editingId.value = row.id
  Object.assign(form, {
    barcode: row.barcode,
    name: row.name,
    categoryId: row.categoryId,
    specification: row.specification,
    unit: row.unit,
    purchasePrice: row.purchasePrice,
    suggestedRetailPrice: row.suggestedRetailPrice,
    currentStock: row.currentStock,
    minStock: row.minStock,
    active: row.active,
  })
  dialogVisible.value = true
}

async function saveProduct() {
  saving.value = true
  try {
    if (editingId.value) {
      await productApi.update(editingId.value, { ...form })
      ElMessage.success('商品更新成功')
    } else {
      await productApi.create({ ...form })
      ElMessage.success('商品创建成功')
    }
    dialogVisible.value = false
    await loadProducts()
  } finally {
    saving.value = false
  }
}

async function createCategory() {
  const { value } = await ElMessageBox.prompt('请输入分类名称', '新增分类', {
    inputPattern: /\S+/,
    inputErrorMessage: '分类名称不能为空',
  })
  await categoryApi.create({ name: value, description: '' })
  ElMessage.success('分类创建成功')
  await loadCategories()
}

function resetSearch() {
  query.q = ''
  query.categoryId = undefined
  query.lowStock = false
  query.active = undefined
  query.page = 0
  loadProducts()
}

onMounted(async () => {
  await loadCategories()
  await loadProducts()
})
</script>

<template>
  <div class="page-grid">
    <section class="panel">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input v-model="query.q" clearable placeholder="商品名或条码" style="width: 220px" @keyup.enter="loadProducts" />
          <el-select v-model="query.categoryId" clearable placeholder="分类" style="width: 150px">
            <el-option v-for="item in categories" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <el-select v-model="query.active" clearable placeholder="状态" style="width: 130px">
            <el-option label="启用" :value="true" />
            <el-option label="停用" :value="false" />
          </el-select>
          <el-checkbox v-model="query.lowStock">低库存</el-checkbox>
          <el-button type="primary" :loading="loading" @click="loadProducts">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </div>
        <div class="toolbar-right">
          <el-button @click="createCategory">新增分类</el-button>
          <el-button type="success" @click="openCreate">新增商品</el-button>
        </div>
      </div>
    </section>

    <section class="panel">
      <el-table :data="products" border height="620" v-loading="loading" empty-text="没有商品数据">
        <el-table-column prop="barcode" label="条码" min-width="150" />
        <el-table-column label="商品" min-width="190">
          <template #default="{ row }">
            <strong>{{ row.name }}</strong>
            <div class="muted">{{ row.categoryName || '未分类' }} / {{ row.specification || '-' }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column label="进货价" width="110"><template #default="{ row }">¥{{ money(row.purchasePrice) }}</template></el-table-column>
        <el-table-column label="建议售价" width="110"><template #default="{ row }">¥{{ money(row.suggestedRetailPrice) }}</template></el-table-column>
        <el-table-column label="库存" width="120">
          <template #default="{ row }">
            <el-tag :type="row.currentStock <= row.minStock ? 'danger' : 'success'">{{ row.currentStock }}</el-tag>
            <span class="muted"> / {{ row.minStock }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }"><el-tag :type="row.active ? 'success' : 'info'">{{ row.active ? '启用' : '停用' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }"><el-button size="small" @click="openEdit(row)">编辑</el-button></template>
        </el-table-column>
      </el-table>
      <div class="toolbar" style="margin-top: 12px">
        <span class="muted">共 {{ total }} 条</span>
        <el-pagination
          v-model:current-page="query.page"
          :page-size="query.size"
          :total="total"
          layout="prev, pager, next"
          @current-change="(page: number) => { query.page = page - 1; loadProducts() }"
        />
      </div>
    </section>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑商品' : '新增商品'" width="720px">
      <el-form label-width="92px">
        <el-row :gutter="12">
          <el-col :span="12"><el-form-item label="条码"><el-input v-model="form.barcode" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="商品名"><el-input v-model="form.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="分类"><el-select v-model="form.categoryId" clearable style="width: 100%"><el-option v-for="item in categories" :key="item.id" :label="item.name" :value="item.id" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="规格"><el-input v-model="form.specification" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="单位"><el-input v-model="form.unit" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="库存"><el-input-number v-model="form.currentStock" :min="0" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="最低库存"><el-input-number v-model="form.minStock" :min="0" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="进货价"><el-input-number v-model="form.purchasePrice" :min="0" :precision="2" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="建议售价"><el-input-number v-model="form.suggestedRetailPrice" :min="0" :precision="2" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="启用"><el-switch v-model="form.active" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveProduct">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>
