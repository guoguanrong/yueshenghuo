<template>
  <div class="settings-view">
    <div class="page-header">
      <h2 class="page-title">⚙️ 设置</h2>
    </div>

    <!-- Budget Settings -->
    <div class="section slide-up">
      <h3 class="section-title">预算设置</h3>
      <div class="card card-shadow">
        <div class="setting-item">
          <label class="setting-label">每月生活费</label>
          <div class="setting-input-wrap">
            <span class="input-prefix">¥</span>
            <input
              v-model.number="form.monthlyBudget"
              type="number"
              class="setting-input"
              min="0"
              step="100"
              @blur="handleSave"
            />
          </div>
        </div>
        <div class="divider"></div>
        <div class="setting-item">
          <label class="setting-label">到账日（每月几号）</label>
          <div class="setting-input-wrap">
            <span class="input-suffix">号</span>
            <input
              v-model.number="form.payDay"
              type="number"
              class="setting-input"
              min="1"
              max="28"
              @blur="handleSave"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Category Management -->
    <div class="section slide-up" style="animation-delay: 0.05s">
      <h3 class="section-title">消费分类</h3>
      <div class="card">
        <div class="category-list">
          <div v-for="(cat, idx) in form.categories" :key="idx" class="category-row">
            <span class="category-name">
              {{ categoryIcons[cat] || '📌' }} {{ cat }}
            </span>
            <button
              v-if="form.categories.length > 1"
              class="remove-btn"
              @click="removeCategory(idx)"
            >
              ✕
            </button>
          </div>
        </div>
        <div class="add-category">
          <input
            v-model="newCategory"
            type="text"
            class="input-field"
            placeholder="输入新分类名称"
            maxlength="10"
            @keyup.enter="addCategory"
          />
          <button class="btn btn-primary" @click="addCategory" :disabled="!newCategory.trim()">
            添加
          </button>
        </div>
      </div>
    </div>

    <!-- Reminder -->
    <div class="section slide-up" style="animation-delay: 0.1s">
      <h3 class="section-title">提醒设置</h3>
      <div class="card">
        <div class="setting-item">
          <label class="setting-label">每日提醒时间</label>
          <input
            v-model="form.reminderTime"
            type="time"
            class="setting-input time-input"
            @change="handleSave"
          />
        </div>
      </div>
    </div>

    <!-- New Period -->
    <div class="section slide-up" style="animation-delay: 0.15s">
      <h3 class="section-title">周期管理</h3>
      <div class="card">
        <p class="setting-desc">
          到账日当天可手动开始新周期，旧周期数据将自动归档至历史记录。
        </p>
        <button class="btn btn-outline btn-block" @click="startNewPeriod">
          🔄 开始新周期
        </button>
      </div>
    </div>

    <!-- Data Management -->
    <div class="section slide-up" style="animation-delay: 0.2s">
      <h3 class="section-title">数据管理</h3>
      <div class="card">
        <button class="btn btn-outline btn-block" @click="exportData" style="margin-bottom: 8px">
          📤 导出数据
        </button>
        <button class="btn btn-outline btn-block text-danger" @click="confirmClear" style="border-color: var(--color-danger-light)">
          🗑️ 清除所有数据
        </button>
      </div>
    </div>

    <!-- Confirm Dialog -->
    <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
      <div class="modal-content card card-shadow">
        <h3 class="modal-title">确认清除</h3>
        <p class="modal-desc">此操作不可恢复，所有数据将被永久删除。</p>
        <div class="modal-actions">
          <button class="btn btn-outline" @click="showConfirm = false">取消</button>
          <button class="btn btn-danger" @click="clearAllData">确认清除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useBudgetStore } from '@/stores/budget'

const store = useBudgetStore()
const showConfirm = ref(false)
const newCategory = ref('')

const categoryIcons = {
  '餐饮': '🍜',
  '交通': '🚌',
  '购物': '🛍️',
  '娱乐': '🎮',
  '日用': '🧴',
  '其他': '📌'
}

const form = ref({
  monthlyBudget: store.monthlyBudget,
  payDay: store.payDay,
  categories: [...store.categories],
  reminderTime: store.reminderTime
})

onMounted(() => {
  form.value = {
    monthlyBudget: store.monthlyBudget,
    payDay: store.payDay,
    categories: [...store.categories],
    reminderTime: store.reminderTime
  }
})

function handleSave() {
  store.updateSettings({
    monthlyBudget: form.value.monthlyBudget,
    payDay: form.value.payDay,
    categories: form.value.categories,
    reminderTime: form.value.reminderTime
  })
}

function addCategory() {
  const name = newCategory.value.trim()
  if (!name) return
  if (form.value.categories.includes(name)) return
  form.value.categories.push(name)
  newCategory.value = ''
  handleSave()
}

function removeCategory(idx) {
  form.value.categories.splice(idx, 1)
  handleSave()
}

function startNewPeriod() {
  if (confirm('确认开始新周期？当前周期数据将归档至历史记录。')) {
    store.startNewPeriod()
  }
}

function exportData() {
  const data = {
    monthlyBudget: store.monthlyBudget,
    payDay: store.payDay,
    categories: store.categories,
    records: store.records,
    history: store.history
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `余额生活_导出_${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function confirmClear() {
  showConfirm.value = true
}

function clearAllData() {
  localStorage.removeItem('balance_life_data')
  showConfirm.value = false
  location.reload()
}
</script>

<style scoped>
.settings-view {
  padding: 16px;
}

.page-header {
  margin-bottom: 16px;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
}

.section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--color-text-secondary);
}

/* Setting Item */
.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}

.setting-label {
  font-size: 14px;
  font-weight: 500;
}

.setting-input-wrap {
  display: flex;
  align-items: center;
  gap: 4px;
}

.input-prefix,
.input-suffix {
  font-size: 14px;
  color: var(--color-text-tertiary);
}

.setting-input {
  width: 100px;
  padding: 8px 12px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 16px;
  font-family: var(--font-family);
  text-align: right;
  outline: none;
  background: var(--color-bg);
}

.setting-input:focus {
  border-color: var(--color-primary);
}

.time-input {
  width: 120px;
  text-align: center;
}

.divider {
  height: 1px;
  background: var(--color-divider);
  margin: 12px 0;
}

.setting-desc {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-bottom: 12px;
  line-height: 1.5;
}

/* Category */
.category-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.category-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}

.category-name {
  font-size: 14px;
}

.remove-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: var(--color-text-tertiary);
  cursor: pointer;
  padding: 4px 8px;
}

.remove-btn:hover {
  color: var(--color-danger);
}

.add-category {
  display: flex;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--color-divider);
}

.add-category .input-field {
  flex: 1;
  padding: 8px 12px;
  font-size: 14px;
}

.add-category .btn {
  padding: 8px 16px;
  font-size: 13px;
  white-space: nowrap;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 24px;
}

.modal-content {
  width: 100%;
  max-width: 300px;
  padding: 24px;
  text-align: center;
}

.modal-title {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 8px;
}

.modal-desc {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-bottom: 20px;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.modal-actions .btn {
  flex: 1;
}
</style>
