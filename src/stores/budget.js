import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'

const STORAGE_KEY = 'balance_life_data'

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) { /* ignore */ }
  return null
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

const DEFAULT_CATEGORIES = ['餐饮', '交通', '购物', '娱乐', '日用', '其他']

export const useBudgetStore = defineStore('budget', () => {
  // 持久化数据
  const raw = loadData()

  const monthlyBudget = ref(raw?.monthlyBudget ?? 2000)
  const payDay = ref(raw?.payDay ?? 10)
  const categories = ref(raw?.categories ?? [...DEFAULT_CATEGORIES])
  const reminderTime = ref(raw?.reminderTime ?? '')
  const records = ref(raw?.records ?? [])
  const history = ref(raw?.history ?? [])

  // 当前周期
  const currentPeriod = computed(() => {
    const today = dayjs()
    const payDayVal = payDay.value
    let periodStart, periodEnd

    if (today.date() >= payDayVal) {
      periodStart = today.date(payDayVal).startOf('day')
      periodEnd = today.add(1, 'month').date(payDayVal).subtract(1, 'day').endOf('day')
    } else {
      periodStart = today.subtract(1, 'month').date(payDayVal).startOf('day')
      periodEnd = today.date(payDayVal).subtract(1, 'day').endOf('day')
    }

    return { start: periodStart, end: periodEnd }
  })

  // 周期总天数
  const totalDays = computed(() => {
    return currentPeriod.value.end.diff(currentPeriod.value.start, 'day') + 1
  })

  // 本周期记录
  const periodRecords = computed(() => {
    const start = currentPeriod.value.start.format('YYYY-MM-DD')
    const end = currentPeriod.value.end.format('YYYY-MM-DD')
    return records.value.filter(r => r.date >= start && r.date <= end)
  })

  // 已花总额
  const totalSpent = computed(() => {
    return periodRecords.value.reduce((sum, r) => sum + r.amount, 0)
  })

  // 剩余金额
  const remaining = computed(() => {
    return monthlyBudget.value - totalSpent.value
  })

  // 剩余天数（含今天）
  const remainingDays = computed(() => {
    const today = dayjs().startOf('day')
    const end = currentPeriod.value.end.startOf('day')
    const days = end.diff(today, 'day') + 1
    return Math.max(days, 1)
  })

  // 每日建议可花金额
  const dailySuggestion = computed(() => {
    if (remainingDays.value <= 0) return 0
    return remaining.value / remainingDays.value
  })

  // 今日花费
  const todaySpent = computed(() => {
    const today = dayjs().format('YYYY-MM-DD')
    return periodRecords.value
      .filter(r => r.date === today)
      .reduce((sum, r) => sum + r.amount, 0)
  })

  // 昨日花费
  const yesterdaySpent = computed(() => {
    const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
    return periodRecords.value
      .filter(r => r.date === yesterday)
      .reduce((sum, r) => sum + r.amount, 0)
  })

  // 今日初始建议金额（今日早上时的建议值 = 昨天结束时的剩余金额 / 昨天结束时的剩余天数）
  const todayInitialSuggestion = computed(() => {
    const budgetPerDay = monthlyBudget.value / totalDays.value
    return budgetPerDay
  })

  // 今日超支/节省
  const todayDiff = computed(() => {
    return todaySpent.value - todayInitialSuggestion.value
  })

  // 智能建议语
  const smartTip = computed(() => {
    const remainRatio = remaining.value / monthlyBudget.value
    const suggest = Math.max(dailySuggestion.value, 0).toFixed(2)

    if (remaining.value < 0) {
      return `警报！本周期已超支 ¥${Math.abs(remaining.value).toFixed(2)}，需要控制开支！`
    }

    if (remainRatio >= 0.6) {
      return `资金宽裕，今日建议花费 ¥${suggest} 元，可以加点餐哦。`
    }

    const yesterdayOver = yesterdaySpent.value > todayInitialSuggestion.value
    const todayOver = todaySpent.value > todayInitialSuggestion.value

    if ((yesterdayOver || todayOver) && remainRatio >= 0.2) {
      return `昨天花超了，今天建议控制在 ¥${suggest} 元以内就能拉回来。`
    }

    if (dailySuggestion.value < todayInitialSuggestion.value * 0.5) {
      return `警报！后边每天只能花 ¥${suggest} 元了，撑住。`
    }

    return `今日建议花费 ¥${suggest}，合理消费哦。`
  })

  // 是否超支
  const isOverBudget = computed(() => remaining.value < 0)

  // 是否省钱模式
  const isSavingMode = computed(() => {
    return dailySuggestion.value > 0 && dailySuggestion.value < todayInitialSuggestion.value * 0.5
  })

  // 保存数据
  function persist() {
    saveData({
      monthlyBudget: monthlyBudget.value,
      payDay: payDay.value,
      categories: categories.value,
      reminderTime: reminderTime.value,
      records: records.value,
      history: history.value
    })
  }

  // 添加记录
  function addRecord(record) {
    records.value.push({
      id: Date.now().toString(),
      ...record,
      createdAt: new Date().toISOString()
    })
    persist()
  }

  // 删除记录
  function deleteRecord(id) {
    records.value = records.value.filter(r => r.id !== id)
    persist()
  }

  // 更新设置
  function updateSettings(settings) {
    if (settings.monthlyBudget !== undefined) monthlyBudget.value = settings.monthlyBudget
    if (settings.payDay !== undefined) payDay.value = settings.payDay
    if (settings.categories !== undefined) categories.value = settings.categories
    if (settings.reminderTime !== undefined) reminderTime.value = settings.reminderTime
    persist()
  }

  // 开始新周期
  function startNewPeriod() {
    const periodInfo = {
      start: currentPeriod.value.start.format('YYYY-MM-DD'),
      end: currentPeriod.value.end.format('YYYY-MM-DD'),
      budget: monthlyBudget.value,
      totalSpent: totalSpent.value,
      remaining: remaining.value,
      records: [...periodRecords.value]
    }
    history.value.push(periodInfo)
    // 不删除旧记录，只是归档
    persist()
  }

  // 获取某天的记录
  function getRecordsByDate(date) {
    const dateStr = typeof date === 'string' ? date : dayjs(date).format('YYYY-MM-DD')
    return records.value.filter(r => r.date === dateStr)
  }

  // 获取某天的花费
  function getSpentByDate(date) {
    const dateStr = typeof date === 'string' ? date : dayjs(date).format('YYYY-MM-DD')
    return records.value
      .filter(r => r.date === dateStr)
      .reduce((sum, r) => sum + r.amount, 0)
  }

  // 分类统计
  const categoryStats = computed(() => {
    const stats = {}
    periodRecords.value.forEach(r => {
      if (!stats[r.category]) stats[r.category] = 0
      stats[r.category] += r.amount
    })
    return Object.entries(stats)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
  })

  // 日均消费
  const dailyAverage = computed(() => {
    const today = dayjs().startOf('day')
    const start = currentPeriod.value.start.startOf('day')
    const passedDays = today.diff(start, 'day') + 1
    if (passedDays <= 0) return 0
    return totalSpent.value / passedDays
  })

  // 超支天数与节省天数
  const overDays = computed(() => {
    let count = 0
    const today = dayjs().startOf('day')
    let d = currentPeriod.value.start.startOf('day')
    while (d.isBefore(today) || d.isSame(today, 'day')) {
      const spent = getSpentByDate(d.format('YYYY-MM-DD'))
      if (spent > todayInitialSuggestion.value) count++
      d = d.add(1, 'day')
    }
    return count
  })

  const saveDays = computed(() => {
    const today = dayjs().startOf('day')
    const start = currentPeriod.value.start.startOf('day')
    const passedDays = today.diff(start, 'day') + 1
    return Math.max(passedDays - overDays.value, 0)
  })

  // 每日消费趋势数据
  const dailyTrend = computed(() => {
    const data = []
    const today = dayjs().startOf('day')
    let d = currentPeriod.value.start.startOf('day')
    while (d.isBefore(today) || d.isSame(today, 'day')) {
      data.push({
        date: d.format('MM/DD'),
        amount: getSpentByDate(d.format('YYYY-MM-DD'))
      })
      d = d.add(1, 'day')
    }
    return data
  })

  return {
    monthlyBudget,
    payDay,
    categories,
    reminderTime,
    records,
    history,
    currentPeriod,
    totalDays,
    periodRecords,
    totalSpent,
    remaining,
    remainingDays,
    dailySuggestion,
    todaySpent,
    yesterdaySpent,
    todayInitialSuggestion,
    todayDiff,
    smartTip,
    isOverBudget,
    isSavingMode,
    categoryStats,
    dailyAverage,
    overDays,
    saveDays,
    dailyTrend,
    addRecord,
    deleteRecord,
    updateSettings,
    startNewPeriod,
    getRecordsByDate,
    getSpentByDate,
    persist
  }
})
