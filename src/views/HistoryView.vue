<template>
  <div class="history-view">
    <div class="page-header">
      <button class="back-btn" @click="$router.back()">←</button>
      <h2 class="page-title">📋 历史周期</h2>
      <div style="width: 36px"></div>
    </div>

    <div v-if="store.history.length === 0" class="empty-state slide-up">
      <div class="card card-shadow empty-card">
        <p>暂无历史记录</p>
        <p class="text-tertiary font-small">完成一个预算周期后会自动归档</p>
      </div>
    </div>

    <div v-else class="history-list">
      <div
        v-for="(period, idx) in reversedHistory"
        :key="idx"
        class="history-card card slide-up"
        :style="{ animationDelay: idx * 0.05 + 's' }"
      >
        <div class="history-header">
          <span class="history-period">{{ period.start }} ~ {{ period.end }}</span>
          <span
            class="history-remaining"
            :class="period.remaining >= 0 ? 'text-success' : 'text-danger'"
          >
            {{ period.remaining >= 0 ? '结余' : '超支' }} ¥{{ Math.abs(period.remaining).toFixed(2) }}
          </span>
        </div>
        <div class="history-stats">
          <div class="history-stat">
            <span class="history-stat-value">¥{{ period.budget.toFixed(0) }}</span>
            <span class="history-stat-label">预算</span>
          </div>
          <div class="history-stat">
            <span class="history-stat-value">¥{{ period.totalSpent.toFixed(2) }}</span>
            <span class="history-stat-label">花费</span>
          </div>
          <div class="history-stat">
            <span class="history-stat-value">{{ period.records?.length ?? 0 }}笔</span>
            <span class="history-stat-label">记录数</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useBudgetStore } from '@/stores/budget'

const store = useBudgetStore()

const reversedHistory = computed(() => {
  return [...store.history].reverse()
})
</script>

<style scoped>
.history-view {
  padding: 16px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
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

.empty-card {
  text-align: center;
  padding: 40px 24px;
  color: var(--color-text-secondary);
  font-size: 14px;
}

.empty-card p:last-child {
  margin-top: 4px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-card {
  padding: 14px 16px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.history-period {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.history-remaining {
  font-size: 14px;
  font-weight: 700;
}

.history-stats {
  display: flex;
  gap: 16px;
}

.history-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.history-stat-value {
  font-size: 14px;
  font-weight: 600;
}

.history-stat-label {
  font-size: 11px;
  color: var(--color-text-tertiary);
}
</style>
