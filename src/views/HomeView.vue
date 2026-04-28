<template>
  <div class="home-view">
    <!-- Header -->
    <div class="header">
      <div class="header-left">
        <h1 class="app-title">余额生活</h1>
        <p class="period-info">{{ periodText }}</p>
      </div>
      <button class="history-btn" @click="$router.push('/history')">
        <span>📋</span>
      </button>
    </div>

    <!-- Main Budget Card -->
    <div class="budget-card card card-shadow slide-up">
      <div class="suggestion-section" :class="{ 'over-budget': store.isOverBudget }">
        <p class="suggestion-label">今日建议可花</p>
        <div class="suggestion-amount">
          <span class="currency">¥</span>
          <span class="amount">{{ dailySuggestionText }}</span>
        </div>
        <div v-if="store.isOverBudget" class="over-budget-badge">
          本周期已超支
        </div>
        <div v-else-if="store.isSavingMode" class="saving-mode-badge">
          进入省钱模式
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-value">¥{{ store.monthlyBudget.toFixed(0) }}</span>
          <span class="stat-label">总预算</span>
        </div>
        <div class="stat-item">
          <span class="stat-value spent">¥{{ store.totalSpent.toFixed(2) }}</span>
          <span class="stat-label">已花费</span>
        </div>
        <div class="stat-item">
          <span class="stat-value" :class="{ danger: store.remaining < 0 }">
            ¥{{ Math.abs(store.remaining).toFixed(2) }}
          </span>
          <span class="stat-label">{{ store.remaining >= 0 ? '剩余' : '超支' }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ store.remainingDays }}天</span>
          <span class="stat-label">剩余天数</span>
        </div>
      </div>
    </div>

    <!-- Today Info -->
    <div class="today-card card slide-up" style="animation-delay: 0.1s">
      <div class="today-header">
        <span class="today-title">今日消费</span>
        <span class="today-amount">¥{{ store.todaySpent.toFixed(2) }}</span>
      </div>
      <div class="today-detail">
        <span :class="store.todayDiff > 0 ? 'text-danger' : 'text-success'" class="diff-text">
          {{ store.todayDiff > 0 ? `超支 ¥${store.todayDiff.toFixed(2)}` : 
            store.todayDiff < 0 ? `节省 ¥${Math.abs(store.todayDiff).toFixed(2)}` : '刚刚好' }}
        </span>
        <span class="text-tertiary font-small">
          建议额 ¥{{ store.todayInitialSuggestion.toFixed(2) }}
        </span>
      </div>
    </div>

    <!-- Smart Tip -->
    <div class="tip-card card slide-up" :class="tipClass" style="animation-delay: 0.2s">
      <div class="tip-content">
        <span class="tip-icon">{{ tipIcon }}</span>
        <p class="tip-text">{{ store.smartTip }}</p>
      </div>
    </div>

    <!-- Quick Record Button -->
    <div class="record-btn-wrap slide-up" style="animation-delay: 0.3s">
      <button class="btn btn-accent btn-lg btn-block record-btn" @click="$router.push('/record')">
        ✏️ 记一笔
      </button>
    </div>

    <!-- Recent Records -->
    <div class="recent-section slide-up" style="animation-delay: 0.4s">
      <h3 class="section-title">最近消费</h3>
      <div v-if="recentRecords.length === 0" class="empty-state">
        <p>还没有消费记录，点击上方按钮开始记账</p>
      </div>
      <div v-else class="record-list">
        <div v-for="r in recentRecords" :key="r.id" class="record-item card">
          <div class="record-left">
            <span class="record-category">{{ r.category }}</span>
            <span class="record-note">{{ r.note || '无备注' }}</span>
          </div>
          <div class="record-right">
            <span class="record-amount">-¥{{ r.amount.toFixed(2) }}</span>
            <span class="record-date text-tertiary font-small">{{ formatDate(r.date) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useBudgetStore } from '@/stores/budget'
import dayjs from 'dayjs'

const store = useBudgetStore()

const periodText = computed(() => {
  const s = store.currentPeriod.start.format('M月D日')
  const e = store.currentPeriod.end.format('M月D日')
  return `${s} ~ ${e}`
})

const dailySuggestionText = computed(() => {
  if (store.isOverBudget) return '0.00'
  return Math.max(store.dailySuggestion, 0).toFixed(2)
})

const tipIcon = computed(() => {
  if (store.isOverBudget) return '🚨'
  if (store.isSavingMode) return '⚠️'
  const ratio = store.remaining / store.monthlyBudget
  if (ratio >= 0.6) return '😊'
  return '💪'
})

const tipClass = computed(() => {
  if (store.isOverBudget) return 'tip-danger'
  if (store.isSavingMode) return 'tip-warning'
  const ratio = store.remaining / store.monthlyBudget
  if (ratio >= 0.6) return 'tip-success'
  return 'tip-normal'
})

const recentRecords = computed(() => {
  return [...store.periodRecords]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt?.localeCompare(a.createdAt))
    .slice(0, 5)
})

function formatDate(date) {
  return dayjs(date).format('M/D')
}
</script>

<style scoped>
.home-view {
  padding: 16px;
  padding-top: 12px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.app-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--color-text-primary);
}

.period-info {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.history-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-bg-card);
  border: none;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
}

/* Budget Card */
.budget-card {
  text-align: center;
  padding: 24px 16px;
}

.suggestion-section {
  margin-bottom: 20px;
}

.suggestion-label {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-bottom: 4px;
}

.suggestion-amount {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
}

.suggestion-amount .currency {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-primary);
}

.suggestion-amount .amount {
  font-size: 44px;
  font-weight: 700;
  color: var(--color-primary);
  letter-spacing: -1px;
}

.suggestion-section.over-budget .suggestion-amount .currency,
.suggestion-section.over-budget .suggestion-amount .amount {
  color: var(--color-danger);
}

.over-budget-badge,
.saving-mode-badge {
  display: inline-block;
  margin-top: 8px;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 600;
}

.over-budget-badge {
  background: rgba(196, 122, 122, 0.12);
  color: var(--color-danger);
}

.saving-mode-badge {
  background: rgba(212, 184, 120, 0.15);
  color: var(--color-warning);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--color-divider);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-value {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text-primary);
}

.stat-value.spent {
  color: var(--color-accent);
}

.stat-value.danger {
  color: var(--color-danger);
}

.stat-label {
  font-size: 11px;
  color: var(--color-text-tertiary);
}

/* Today Card */
.today-card {
  margin-top: 12px;
  padding: 14px 16px;
}

.today-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.today-title {
  font-size: 14px;
  color: var(--color-text-secondary);
}

.today-amount {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text-primary);
}

.today-detail {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
}

.diff-text {
  font-size: 13px;
  font-weight: 600;
}

/* Tip Card */
.tip-card {
  margin-top: 12px;
  padding: 14px 16px;
}

.tip-content {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.tip-icon {
  font-size: 20px;
  flex-shrink: 0;
  margin-top: 1px;
}

.tip-text {
  font-size: 14px;
  line-height: 1.5;
  color: var(--color-text-primary);
}

.tip-card.tip-danger {
  background: rgba(196, 122, 122, 0.08);
  border-left: 3px solid var(--color-danger);
}

.tip-card.tip-warning {
  background: rgba(212, 184, 120, 0.08);
  border-left: 3px solid var(--color-warning);
}

.tip-card.tip-success {
  background: rgba(122, 175, 142, 0.08);
  border-left: 3px solid var(--color-success);
}

.tip-card.tip-normal {
  background: rgba(123, 141, 166, 0.08);
  border-left: 3px solid var(--color-primary);
}

/* Record Button */
.record-btn-wrap {
  margin-top: 16px;
}

.record-btn {
  padding: 16px;
  font-size: 17px;
  border-radius: var(--radius-lg);
}

/* Recent Records */
.recent-section {
  margin-top: 24px;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--color-text-primary);
}

.empty-state {
  text-align: center;
  padding: 32px 16px;
  color: var(--color-text-tertiary);
  font-size: 14px;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
}

.record-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.record-category {
  font-size: 14px;
  font-weight: 600;
}

.record-note {
  font-size: 12px;
  color: var(--color-text-tertiary);
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.record-amount {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-danger);
}

.record-date {
  font-size: 11px;
}
</style>
