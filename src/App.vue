<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import {
  Bot,
  Boxes,
  ChartColumn,
  CircleDollarSign,
  LayoutDashboard,
  PackageSearch,
  RefreshCw,
} from 'lucide-vue-next'
import { healthApi } from './api'
import { getApiBaseUrl } from './api/baseUrl'

const route = useRoute()
const databaseStatus = ref('检查中')
const checking = ref(false)
const apiBaseUrl = getApiBaseUrl()

const navItems = [
  { path: '/checkout', label: '收银台', icon: CircleDollarSign },
  { path: '/stock-in', label: '扫码入库', icon: Boxes },
  { path: '/products', label: '商品管理', icon: PackageSearch },
  { path: '/dashboard', label: '经营统计', icon: ChartColumn },
  { path: '/ai', label: 'AI 建议', icon: Bot },
]

const pageTitle = computed(() => navItems.find((item) => item.path === route.path)?.label || 'POS 系统')

async function checkHealth() {
  checking.value = true
  try {
    const health = await healthApi.get()
    databaseStatus.value = health.database === 'UP' ? '数据库正常' : '数据库未知'
  } catch {
    databaseStatus.value = '后端未连接'
  } finally {
    checking.value = false
  }
}

onMounted(checkHealth)
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <LayoutDashboard :size="24" />
        <div>
          <strong>POS 收银系统</strong>
          <span>烟酒百货小店</span>
        </div>
      </div>

      <nav class="nav-list">
        <RouterLink v-for="item in navItems" :key="item.path" :to="item.path" class="nav-item">
          <component :is="item.icon" :size="18" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </aside>

    <main class="main-panel">
      <header class="topbar">
        <div>
          <h1>{{ pageTitle }}</h1>
          <p>接口地址：{{ apiBaseUrl }}</p>
        </div>
        <el-button :loading="checking" @click="checkHealth">
          <RefreshCw :size="16" />
          {{ databaseStatus }}
        </el-button>
      </header>

      <section class="content">
        <RouterView />
      </section>
    </main>
  </div>
</template>
