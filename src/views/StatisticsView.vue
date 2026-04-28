<template>
  <div class="statistics-view">
    <div class="page-header">
      <h2 class="page-title">📊 消费统计</h2>
      <span class="period-text text-secondary font-small">{{ periodText }}</span>
    </div>

    <!-- Summary Cards -->
    <div class="summary-row slide-up">
      <div class="summary-card card card-shadow">
        <span class="summary-value">¥{{ store.totalSpent.toFixed(2) }}</span>
        <span class="summary-label">总消费</span>
      </div>
      <div class="summary-card card card-shadow">
        <span class="summary-value">¥{{ store.dailyAverage.toFixed(2) }}</span>
        <span class="summary-label">日均消费</span>
      </div>
    </div>

    <div class="summary-row slide-up" style="animation-delay: 0.05s">
      <div class="summary-card card">
        <span class="summary-value text-success">{{ store.saveDays }}天</span>
        <span class="summary-label">节省天数</span>
      </div>
      <div class="summary-card card">
        <span class="summary-value text-danger">{{ store.overDays }}天</span>
        <span class="summary-label">超支天数</span>
      </div>
    </div>

    <!-- Category Stats -->
    <div class="section slide-up" style="animation-delay: 0.1s">
      <h3 class="section-title">分类统计</h3>
      <div class="card category-card">
        <div v-if="store.categoryStats.length === 0" class="empty-state">
          暂无消费数据
        </div>
        <div v-else>
          <!-- Bar Chart -->
          <div class="bar-chart">
            <div
              v-for="(cat, idx) in store.categoryStats"
              :key="cat.name"
              class="bar-item"
            >
              <div class="bar-label">
                <span>{{ categoryIcons[cat.name] || '📌' }} {{ cat.name }}</span>
                <span class="bar-amount">¥{{ cat.amount.toFixed(2) }}</span>
              </div>
              <div class="bar-track">
                <div
                  class="bar-fill"
                  :style="{
                    width: (cat.amount / store.totalSpent * 100) + '%',
                    background: chartColors[idx % chartColors.length]
                  }"
                ></div>
              </div>
              <span class="bar-percent text-tertiary font-small">
                {{ (cat.amount / store.totalSpent * 100).toFixed(1) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Daily Trend -->
    <div class="section slide-up" style="animation-delay: 0.15s">
      <h3 class="section-title">每日消费趋势</h3>
      <div class="card trend-card">
        <div v-if="store.dailyTrend.length === 0" class="empty-state">
          暂无消费数据
        </div>
        <div v-else class="trend-chart">
          <div class="trend-y-axis">
            <span>{{ maxTrendAmount.toFixed(0) }}</span>
            <span>{{ (maxTrendAmount / 2).toFixed(0) }}</span>
            <span>0</span>
          </div>
          <div class="trend-bars-wrap">
            <div
              class="budget-line"
              :style="{ bottom: (budgetPerDay / maxTrendAmount * 100) + '%' }"
            ></div>
            <div class="trend-bars">
              <div
                v-for="d in store.dailyTrend"
                :key="d.date"
                class="trend-bar-wrap"
              >
                <div class="trend-bar">
                  <div
                    class="trend-fill"
                    :style="{ height: (d.amount / maxTrendAmount * 100) + '%' }"
                    :class="{ over: d.amount > budgetPerDay }"
                  ></div>
                </div>
                <span class="trend-label font-small">{{ d.date }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="trend-legend">
          <span class="legend-line budget-ref"></span>
          <span class="text-tertiary font-small">每日建议额 ¥{{ budgetPerDay.toFixed(0) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useBudgetStore } from '@/stores/budget'

const store = useBudgetStore()

const categoryIcons = {
  '餐饮': '🍜',
  '交通': '🚌',
  '购物': '🛍️',
  '娱乐': '🎮',
  '日用': '🧴',
  '其他': '📌'
}

const chartColors = [
  '#7B8DA6', '#D4A574', '#7AAF8E', '#C47A7A', '#D4B878', '#9B8EC4'
]

const budgetPerDay = computed(() => store.monthlyBudget / store.totalDays)

const periodText = computed(() => {
  const s = store.currentPeriod.start.format('M/D')
  const e = store.currentPeriod.end.format('M/D')
  return `${s} ~ ${e}`
})

const maxTrendAmount = computed(() => {
  if (store.dailyTrend.length === 0) return 100
  const max = Math.max(...store.dailyTrend.map(d => d.amount))
  return Math.max(max, budgetPerDay.value) * 1.2
})
</script>

<style scoped>
.statistics-view {
  padding: 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
}

/* Summary */
.summary-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 10px;
}

.summary-card {
  text-align: center;
  padding: 14px 12px;
}

.summary-value {
  display: block;
  font-size: 20px;
  font-weight: 700;
  color: var(--color-text-primary);
}

.summary-label {
  display: block;
  font-size: 12px;
  color: var(--color-text-tertiary);
  margin-top: 2px;
}

/* Section */
.section {
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 10px;
}

.empty-state {
  text-align: center;
  padding: 24px;
  color: var(--color-text-tertiary);
  font-size: 14px;
}

/* Category Bar Chart */
.category-card {
  padding: 16px;
}

.bar-item {
  display: grid;
  grid-template-columns: 1fr 24px;
  grid-template-rows: auto auto;
  gap: 4px 8px;
  margin-bottom: 14px;
}

.bar-item:last-child {
  margin-bottom: 0;
}

.bar-label {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 500;
  grid-column: 1 / -1;
}

.bar-amount {
  color: var(--color-text-secondary);
}

.bar-track {
  height: 6px;
  background: var(--color-divider);
  border-radius: 3px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
  min-width: 4px;
}

.bar-percent {
  font-size: 11px;
  text-align: right;
}

/* Trend Chart */
.trend-card {
  padding: 16px;
}

.trend-chart {
  display: flex;
  gap: 8px;
  height: 160px;
}

.trend-y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 10px;
  color: var(--color-text-tertiary);
  text-align: right;
  min-width: 28px;
  padding: 2px 0;
}

.trend-bars-wrap {
  flex: 1;
  position: relative;
  height: 100%;
}

.budget-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 0;
  border-top: 1.5px dashed var(--color-accent);
  opacity: 0.5;
  z-index: 2;
  pointer-events: none;
}

.trend-bars {
  height: calc(100% - 20px);
  display: flex;
  align-items: flex-end;
  gap: 2px;
}

.trend-bar-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}

.trend-bar {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
}

.trend-fill {
  width: 100%;
  min-height: 2px;
  background: var(--color-primary-light);
  border-radius: 2px 2px 0 0;
  transition: height 0.3s ease;
}

.trend-fill.over {
  background: var(--color-danger-light);
}

.trend-label {
  font-size: 9px;
  color: var(--color-text-tertiary);
  margin-top: 4px;
  white-space: nowrap;
}

.trend-legend {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px solid var(--color-divider);
}

.legend-line {
  width: 16px;
  height: 1.5px;
  background: var(--color-accent);
}

.legend-line.budget-ref {
  border-top: 1.5px dashed var(--color-accent);
  background: none;
  height: 0;
}
</style>
