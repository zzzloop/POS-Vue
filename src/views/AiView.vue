<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Settings } from 'lucide-vue-next'
import DOMPurify from 'dompurify'
import MarkdownIt from 'markdown-it'
import { aiApi } from '../api'
import type { AiSuggestionResponse } from '../types/api'
import { monthStart, today } from '../utils/format'

const AI_CONFIG_KEY = 'pos.ai.config'
const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
})

const loading = ref(false)
const result = ref<AiSuggestionResponse>()
const configVisible = ref(false)
const form = reactive({
  startDate: monthStart(),
  endDate: today(),
  extraQuestion: '下个月应该多进哪些货，哪些商品应该少进？',
})
const aiConfig = reactive({
  provider: 'deepseek',
  apiKey: '',
})

const configuredLabel = computed(() => (aiConfig.apiKey.trim() ? 'DeepSeek 已配置' : '未配置 Key'))
const renderedSuggestion = computed(() => {
  if (!result.value?.suggestion) return ''
  return DOMPurify.sanitize(markdown.render(result.value.suggestion))
})

loadAiConfig()

async function submit() {
  loading.value = true
  try {
    const apiKey = aiConfig.apiKey.trim()
    result.value = await aiApi.suggestions({ ...form, apiKey: apiKey || undefined })
  } catch {
    result.value = undefined
  } finally {
    loading.value = false
  }
}

function openConfig() {
  configVisible.value = true
}

function saveConfig() {
  localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(aiConfig))
  configVisible.value = false
  ElMessage.success('AI 配置已保存')
}

function clearConfig() {
  aiConfig.provider = 'deepseek'
  aiConfig.apiKey = ''
  localStorage.removeItem(AI_CONFIG_KEY)
  ElMessage.success('AI 配置已清空')
}

function loadAiConfig() {
  const saved = localStorage.getItem(AI_CONFIG_KEY)
  if (!saved) return
  try {
    const parsed = JSON.parse(saved) as Partial<typeof aiConfig>
    aiConfig.provider = parsed.provider === 'deepseek' ? parsed.provider : 'deepseek'
    aiConfig.apiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey : ''
  } catch {
    localStorage.removeItem(AI_CONFIG_KEY)
  }
}
</script>

<template>
  <div class="page-grid">
    <section class="panel">
      <div class="panel-title">
        <div>
          <h2>AI 经营建议</h2>
          <span class="muted">{{ configuredLabel }}</span>
        </div>
        <el-button @click="openConfig">
          <Settings :size="16" />
          AI 配置
        </el-button>
      </div>
      <el-form label-width="96px">
        <el-row :gutter="12">
          <el-col :xs="24" :md="6"><el-form-item label="开始日期"><el-date-picker v-model="form.startDate" value-format="YYYY-MM-DD" type="date" style="width: 100%" /></el-form-item></el-col>
          <el-col :xs="24" :md="6"><el-form-item label="结束日期"><el-date-picker v-model="form.endDate" value-format="YYYY-MM-DD" type="date" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="问题"><el-input v-model="form.extraQuestion" type="textarea" :rows="3" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <div class="toolbar"><span class="muted">建议会结合统计看板数据生成</span><el-button type="primary" :loading="loading" @click="submit">生成建议</el-button></div>
    </section>

    <section class="panel">
      <el-empty v-if="!result" description="还没有生成建议" />
      <template v-else>
        <div class="panel-title">
          <h2>{{ result.aiCalled ? 'DeepSeek 建议' : '本地规则建议' }}</h2>
          <el-tag>{{ result.model }}</el-tag>
        </div>
        <div class="suggestion markdown-body" v-html="renderedSuggestion"></div>
        <el-collapse style="margin-top: 12px">
          <el-collapse-item title="查看发送给模型的 Prompt" name="prompt">
            <pre>{{ result.prompt }}</pre>
          </el-collapse-item>
        </el-collapse>
      </template>
    </section>

    <el-dialog v-model="configVisible" title="AI 配置" width="420px">
      <el-form label-width="88px">
        <el-form-item label="模型服务">
          <el-select v-model="aiConfig.provider" style="width: 100%">
            <el-option label="DeepSeek" value="deepseek" />
          </el-select>
        </el-form-item>
        <el-form-item label="API Key">
          <el-input v-model="aiConfig.apiKey" show-password placeholder="sk-..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="clearConfig">清空</el-button>
        <el-button @click="configVisible = false">取消</el-button>
        <el-button type="primary" @click="saveConfig">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.suggestion {
  color: #111827;
}

.markdown-body {
  line-height: 1.85;
  font-size: 15px;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  margin: 16px 0 8px;
  color: #0f172a;
  font-weight: 700;
}

.markdown-body :deep(h1) {
  font-size: 22px;
}

.markdown-body :deep(h2) {
  font-size: 19px;
}

.markdown-body :deep(h3) {
  font-size: 17px;
}

.markdown-body :deep(p) {
  margin: 8px 0;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin: 8px 0 12px;
  padding-left: 22px;
}

.markdown-body :deep(li) {
  margin: 5px 0;
}

.markdown-body :deep(strong) {
  color: #0f766e;
  font-weight: 700;
}

.markdown-body :deep(blockquote) {
  margin: 12px 0;
  padding: 8px 12px;
  border-left: 3px solid #14b8a6;
  background: #f0fdfa;
  color: #334155;
}

.markdown-body :deep(code) {
  padding: 2px 5px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #be123c;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.92em;
}

.markdown-body :deep(pre) {
  overflow: auto;
  margin: 12px 0;
  padding: 12px;
  border-radius: 8px;
  background: #0f172a;
  color: #e2e8f0;
}

.markdown-body :deep(pre code) {
  padding: 0;
  background: transparent;
  color: inherit;
}

pre {
  white-space: pre-wrap;
  margin: 0;
  color: #334155;
}
</style>
