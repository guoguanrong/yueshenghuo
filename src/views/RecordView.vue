<template>
  <div class="record-view">
    <div class="page-header">
      <button class="back-btn" @click="$router.back()">
        <span>←</span>
      </button>
      <h2 class="page-title">记一笔</h2>
      <div style="width: 36px"></div>
    </div>

    <div class="form-container slide-up">
      <!-- Amount Input -->
      <div class="amount-section card card-shadow">
        <label class="field-label">金额</label>
        <div class="amount-input-wrap">
          <span class="amount-prefix">¥</span>
          <input
            ref="amountInput"
            v-model="form.amount"
            type="number"
            class="amount-input"
            placeholder="0.00"
            step="0.01"
            min="0"
            inputmode="decimal"
          />
        </div>
      </div>

      <!-- Category -->
      <div class="category-section card">
        <label class="field-label">分类</label>
        <div class="category-grid">
          <button
            v-for="cat in store.categories"
            :key="cat"
            class="category-chip"
            :class="{ active: form.category === cat }"
            @click="form.category = cat"
          >
            {{ categoryIcons[cat] || '📌' }} {{ cat }}
          </button>
        </div>
      </div>

      <!-- Date -->
      <div class="date-section card">
        <label class="field-label">日期</label>
        <input
          v-model="form.date"
          type="date"
          class="input-field"
          :max="todayStr"
        />
      </div>

      <!-- Note -->
      <div class="note-section card">
        <label class="field-label">备注</label>
        <input
          v-model="form.note"
          type="text"
          class="input-field"
          placeholder="添加备注（可选）"
          maxlength="50"
        />
      </div>

      <!-- Save Button -->
      <button
        class="btn btn-primary btn-lg btn-block save-btn"
        :disabled="!canSave"
        @click="saveRecord"
      >
        保存
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBudgetStore } from '@/stores/budget'
import dayjs from 'dayjs'

const router = useRouter()
const store = useBudgetStore()
const amountInput = ref(null)

const categoryIcons = {
  '餐饮': '🍜',
  '交通': '🚌',
  '购物': '🛍️',
  '娱乐': '🎮',
  '日用': '🧴',
  '其他': '📌'
}

const todayStr = dayjs().format('YYYY-MM-DD')

const form = ref({
  amount: '',
  category: '餐饮',
  date: todayStr,
  note: ''
})

const canSave = computed(() => {
  const amount = parseFloat(form.value.amount)
  return amount > 0 && form.value.category && form.value.date
})

function saveRecord() {
  if (!canSave.value) return
  
  store.addRecord({
    amount: parseFloat(parseFloat(form.value.amount).toFixed(2)),
    category: form.value.category,
    date: form.value.date,
    note: form.value.note.trim()
  })

  router.push('/')
}

onMounted(() => {
  setTimeout(() => {
    amountInput.value?.focus()
  }, 300)
})
</script>

<style scoped>
.record-view {
  padding: 16px;
  min-height: 100vh;
  background: var(--color-bg);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.back-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-bg-card);
  border: none;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
}

.page-title {
  font-size: 18px;
  font-weight: 700;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: 8px;
}

/* Amount */
.amount-section {
  padding: 20px 16px;
}

.amount-input-wrap {
  display: flex;
  align-items: center;
  gap: 4px;
}

.amount-prefix {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-primary);
}

.amount-input {
  flex: 1;
  font-size: 36px;
  font-weight: 700;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-text-primary);
  font-family: var(--font-family);
}

.amount-input::placeholder {
  color: var(--color-text-tertiary);
}

/* Category */
.category-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.category-chip {
  padding: 8px 14px;
  border-radius: var(--radius-full);
  border: 1.5px solid var(--color-border);
  background: transparent;
  font-size: 13px;
  font-family: var(--font-family);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.category-chip.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}

.category-chip:active {
  transform: scale(0.95);
}

/* Date input fix */
.date-section input[type="date"] {
  -webkit-appearance: none;
}

/* Save Button */
.save-btn {
  margin-top: 8px;
  border-radius: var(--radius-lg);
  opacity: 1;
  transition: opacity 0.2s;
}

.save-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
