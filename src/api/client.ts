import axios from 'axios'
import { ElMessage } from 'element-plus'
import type { ApiResponse } from '../types/api'
import { getApiBaseUrl } from './baseUrl'

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
})

apiClient.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiResponse<unknown>
    if (payload && typeof payload.success === 'boolean') {
      if (payload.success) return payload.data
      ElMessage.error(payload.message || '请求失败')
      return Promise.reject(new Error(payload.message || '请求失败'))
    }
    return response.data
  },
  (error) => {
    const message = error?.response?.data?.message || error?.message || '网络请求失败'
    ElMessage.error(message)
    return Promise.reject(error)
  },
)
