import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/checkout' },
    { path: '/checkout', component: () => import('../views/CheckoutView.vue') },
    { path: '/stock-in', component: () => import('../views/StockInView.vue') },
    { path: '/products', component: () => import('../views/ProductsView.vue') },
    { path: '/dashboard', component: () => import('../views/DashboardView.vue') },
    { path: '/ai', component: () => import('../views/AiView.vue') },
  ],
})
