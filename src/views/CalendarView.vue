<template>
  <div class="calendar-view">
    <div class="page-header">
      <h2 class="page-title">📅 消费日历</h2>
      <div class="month-nav">
        <button class="nav-btn" @click="prevMonth">‹</button>
        <span class="month-text">{{ viewMonth.format('YYYY年M月') }}</span>
        <button class="nav-btn" @click="nextMonth">›</button>
      </div>
    </div>

    <!-- Legend -->
    <div class="legend">
      <span class="legend-item"><i class="dot green"></i>节省</span>
      <span class="legend-item"><i class="dot yellow"></i>轻微超支</span>
      <span class="legend-item"><i class="dot red"></i>明显超支</span>
    </div>

    <!-- Calendar Grid -->
    <div class="calendar-card card card-shadow">
      <div class="weekday-header">
        <span v-for="d in weekdays" :key="d" class="weekday">{{ d }}</span>
      </div>
      <div class="calendar-grid">
        <div
          v-for="(day, idx) in calendarDays"
          :key="idx"
          class="day-cell"
          :class="{
            'other-month': !day.currentMonth,
            'today': day.isToday,
            'in-period': day.inPeriod,
            'green': day.status === 'green',
            'yellow': day.status === 'yellow',
            'red': day.status === 'red'
          }"
          @click="day.currentMonth && selectDay(day)"
        >
          <span class="day-number">{{ day.day }}</span>
          <span v-if="day.spent > 0" class="day-spent">¥{{ day.spent.toFixed(0) }}</span>
        </div>
      </div>
    </div>

    <!-- Day Detail -->
    <div v-if="selectedDay" class="day-detail slide-up">
      <div class="detail-header card">
        <div class="detail-date">
          <span class="detail-date-text">{{ selectedDay.format('M月D日 dddd') }}</span>
          <span class="detail-spent" :class="selectedDayStatus">
            消费 ¥{{ selectedDaySpent.toFixed(2) }}
          </span>
        </div>
        <span class="detail-suggest text-tertiary font-small">
          建议额 ¥{{ store.todayInitialSuggestion.toFixed(2) }}
        </span>
      </div>

      <div v-if="selectedDayRecords.length === 0" class="empty-state card">
        <p>当天没有消费记录</p>
      </div>
      <div v-else class="detail-list">
        <div v-for="r in selectedDayRecords" :key="r.id" class="detail-item card">
          <div class="detail-item-left">
            <span class="detail-category">{{ r.category }}</span>
            <span class="detail-note text-tertiary font-small">{{ r.note || '无备注' }}</span>
          </div>
          <div class="detail-item-right">
            <span class="detail-amount">¥{{ r.amount.toFixed(2) }}</span>
            <button class="delete-btn" @click="handleDelete(r.id)">🗑️</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useBudgetStore } from '@/stores/budget'
import dayjs from 'dayjs'

const store = useBudgetStore()
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const viewMonth = ref(dayjs().startOf('month'))
const selectedDay = ref(null)

const budgetPerDay = computed(() => store.monthlyBudget / store.totalDays)

function prevMonth() {
  viewMonth.value = viewMonth.value.subtract(1, 'month')
  selectedDay.value = null
}

function nextMonth() {
  viewMonth.value = viewMonth.value.add(1, 'month')
  selectedDay.value = null
}

const calendarDays = computed(() => {
  const start = viewMonth.value.startOf('month')
  const startDay = start.day()
  const daysInMonth = start.daysInMonth()
  const days = []

  // Previous month days
  const prevMonth = start.subtract(1, 'month')
  const prevDays = prevMonth.daysInMonth()
  for (let i = startDay - 1; i >= 0; i--) {
    const d = prevMonth.date(prevDays - i)
    days.push(makeDay(d, false))
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const d = start.date(i)
    days.push(makeDay(d, true))
  }

  // Next month days
  const remaining = 42 - days.length
  const nextMonth2 = start.add(1, 'month')
  for (let i = 1; i <= remaining; i++) {
    const d = nextMonth2.date(i)
    days.push(makeDay(d, false))
  }

  return days
})

function makeDay(date, currentMonth) {
  const dateStr = date.format('YYYY-MM-DD')
  const spent = store.getSpentByDate(dateStr)
  const inPeriod = date.isAfter(store.currentPeriod.start.subtract(1, 'day')) &&
                   date.isBefore(store.currentPeriod.end.add(1, 'day'))
  
  let status = ''
  if (currentMonth && spent > 0 && inPeriod) {
    const ratio = spent / budgetPerDay.value
    if (ratio <= 1) status = 'green'
    else if (ratio <= 1.5) status = 'yellow'
    else status = 'red'
  }

  return {
    dateStr,
    day: date.date(),
    currentMonth,
    isToday: dateStr === dayjs().format('YYYY-MM-DD'),
    inPeriod,
    spent,
    status,
    fullDate: date
  }
}

const selectedDayRecords = computed(() => {
  if (!selectedDay.value) return []
  return store.getRecordsByDate(selectedDay.value.format('YYYY-MM-DD'))
})

const selectedDaySpent = computed(() => {
  return selectedDayRecords.value.reduce((sum, r) => sum + r.amount, 0)
})

const selectedDayStatus = computed(() => {
  if (selectedDaySpent.value <= budgetPerDay.value) return 'text-success'
  if (selectedDaySpent.value <= budgetPerDay.value * 1.5) return 'text-warning'
  return 'text-danger'
})

function selectDay(day) {
  selectedDay.value = day.fullDate
}

function handleDelete(id) {
  store.deleteRecord(id)
}
</script>

<style scoped>
.calendar-view {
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

.month-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-btn {
  width: 32px;
  height: 32px;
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

.month-text {
  font-size: 14px;
  font-weight: 600;
  min-width: 80px;
  text-align: center;
}

/* Legend */
.legend {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  padding: 0 4px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-secondary);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot.green { background: var(--color-success); }
.dot.yellow { background: var(--color-warning); }
.dot.red { background: var(--color-danger); }

/* Calendar */
.calendar-card {
  padding: 12px;
}

.weekday-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  margin-bottom: 8px;
}

.weekday {
  font-size: 12px;
  color: var(--color-text-tertiary);
  font-weight: 600;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.day-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.15s;
  position: relative;
}

.day-cell.other-month {
  opacity: 0.3;
}

.day-cell.today .day-number {
  color: var(--color-primary);
  font-weight: 700;
}

.day-cell.in-period.green {
  background: rgba(122, 175, 142, 0.12);
}

.day-cell.in-period.yellow {
  background: rgba(212, 184, 120, 0.15);
}

.day-cell.in-period.red {
  background: rgba(196, 122, 122, 0.12);
}

.day-cell:active {
  background: rgba(123, 141, 166, 0.1);
}

.day-number {
  font-size: 13px;
  font-weight: 500;
}

.day-spent {
  font-size: 9px;
  color: var(--color-text-tertiary);
  margin-top: 1px;
}

.day-cell.green .day-spent { color: var(--color-success); }
.day-cell.yellow .day-spent { color: var(--color-warning); }
.day-cell.red .day-spent { color: var(--color-danger); }

/* Day Detail */
.day-detail {
  margin-top: 16px;
}

.detail-header {
  padding: 14px 16px;
  margin-bottom: 8px;
}

.detail-date {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-date-text {
  font-size: 16px;
  font-weight: 600;
}

.detail-spent {
  font-size: 15px;
  font-weight: 700;
}

.detail-suggest {
  margin-top: 4px;
  display: block;
}

.empty-state {
  text-align: center;
  padding: 24px;
  color: var(--color-text-tertiary);
  font-size: 14px;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
}

.detail-item-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.detail-category {
  font-size: 14px;
  font-weight: 600;
}

.detail-note {
  font-size: 12px;
}

.detail-item-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-amount {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-accent);
}

.delete-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  opacity: 0.6;
}

.delete-btn:active {
  opacity: 1;
}
</style>
