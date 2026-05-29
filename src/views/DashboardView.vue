<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import type { ECharts } from 'echarts/core'
import { analyticsApi } from '../api'
import type { DashboardResponse } from '../types/api'
import { money, monthStart, today } from '../utils/format'

const loading = ref(false)
const dashboard = ref<DashboardResponse>()
const dailyRef = ref<HTMLElement>()
const topRef = ref<HTMLElement>()
const categoryRef = ref<HTMLElement>()
const filters = reactive({ startDate: monthStart(), endDate: today() })
let dailyChart: ECharts | undefined
let topChart: ECharts | undefined
let categoryChart: ECharts | undefined

echarts.use([BarChart, LineChart, PieChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer])

async function loadDashboard() {
  loading.value = true
  try {
    dashboard.value = await analyticsApi.dashboard(filters)
    await nextTick()
    renderCharts()
  } finally {
    loading.value = false
  }
}

function renderCharts() {
  if (!dashboard.value) return
  dailyChart = dailyChart || echarts.init(dailyRef.value!)
  topChart = topChart || echarts.init(topRef.value!)
  categoryChart = categoryChart || echarts.init(categoryRef.value!)

  dailyChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 36 },
    xAxis: { type: 'category', data: dashboard.value.dailySales.map((item) => item.label) },
    yAxis: { type: 'value' },
    series: [{ type: 'line', smooth: true, areaStyle: {}, data: dashboard.value.dailySales.map((item) => item.amount) }],
  })

  topChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 70, right: 20, top: 25, bottom: 36 },
    xAxis: { type: 'category', data: dashboard.value.topProducts.map((item) => item.label), axisLabel: { rotate: 25 } },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: dashboard.value.topProducts.map((item) => item.quantity), itemStyle: { color: '#2563eb' } }],
  })

  categoryChart.setOption({
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['42%', '68%'],
        data: dashboard.value.categorySales.map((item) => ({ name: item.label, value: item.amount })),
      },
    ],
  })
}

function resizeCharts() {
  dailyChart?.resize()
  topChart?.resize()
  categoryChart?.resize()
}

onMounted(() => {
  loadDashboard()
  window.addEventListener('resize', resizeCharts)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts)
  dailyChart?.dispose()
  topChart?.dispose()
  categoryChart?.dispose()
})
</script>

<template>
  <div class="page-grid" v-loading="loading">
    <section class="panel">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-date-picker v-model="filters.startDate" value-format="YYYY-MM-DD" type="date" />
          <el-date-picker v-model="filters.endDate" value-format="YYYY-MM-DD" type="date" />
          <el-button type="primary" :loading="loading" @click="loadDashboard">刷新统计</el-button>
        </div>
        <span class="muted">{{ dashboard?.startDate }} 至 {{ dashboard?.endDate }}</span>
      </div>
    </section>

    <section class="summary-strip">
      <div class="summary-item"><span>本期进货金额</span><strong>¥{{ money(dashboard?.metrics.monthlyPurchaseAmount) }}</strong></div>
      <div class="summary-item"><span>本期销售额</span><strong>¥{{ money(dashboard?.metrics.monthlySalesAmount) }}</strong></div>
      <div class="summary-item"><span>本期毛利</span><strong>¥{{ money(dashboard?.metrics.monthlyGrossProfit) }}</strong></div>
      <div class="summary-item"><span>订单 / 低库存</span><strong>{{ dashboard?.metrics.monthlyOrderCount || 0 }} / {{ dashboard?.metrics.lowStockProductCount || 0 }}</strong></div>
    </section>

    <el-row :gutter="14">
      <el-col :xs="24" :lg="12">
        <section class="panel">
          <div class="panel-title"><h2>每日销售额</h2></div>
          <div ref="dailyRef" class="chart-box"></div>
        </section>
      </el-col>
      <el-col :xs="24" :lg="12">
        <section class="panel">
          <div class="panel-title"><h2>热销商品数量</h2></div>
          <div ref="topRef" class="chart-box"></div>
        </section>
      </el-col>
    </el-row>

    <el-row :gutter="14">
      <el-col :xs="24" :lg="10">
        <section class="panel">
          <div class="panel-title"><h2>分类销售占比</h2></div>
          <div ref="categoryRef" class="chart-box"></div>
        </section>
      </el-col>
      <el-col :xs="24" :lg="14">
        <section class="panel">
          <div class="panel-title"><h2>低库存商品</h2></div>
          <el-table :data="dashboard?.lowStockProducts || []" border height="320" empty-text="暂无低库存商品">
            <el-table-column prop="name" label="商品" min-width="150" />
            <el-table-column prop="barcode" label="条码" min-width="140" />
            <el-table-column prop="categoryName" label="分类" width="110" />
            <el-table-column label="库存" width="110">
              <template #default="{ row }"><span class="danger">{{ row.currentStock }}</span> / {{ row.minStock }}</template>
            </el-table-column>
            <el-table-column label="建议售价" width="110"><template #default="{ row }">¥{{ money(row.suggestedRetailPrice) }}</template></el-table-column>
          </el-table>
        </section>
      </el-col>
    </el-row>
  </div>
</template>
