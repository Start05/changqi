<template>
  <div
    class="flex flex-col min-h-screen bg-[#F9FAFB] overflow-hidden supports-[overflow:clip]:overflow-clip"
  >
    <!-- 网页整体架构 -->
    <div class="w-full flex justify-center">
      <div class="w-[80%] mx-auto flex gap-8 py-8">
        <!-- 左侧导航栏 -->
        <aside
          class="absolute left-0 top-1/2 -translate-y-1/2 w-16 hover:w-52 transition-all duration-300 group z-20"
        >
          <div class="bg-white rounded-xl shadow-sm p-3 overflow-hidden">
            <nav class="space-y-2">
              <!-- 返回首页选项 -->
              <router-link to="/" custom v-slot="{ navigate, isActive }">
                <button
                  @click="navigate"
                  class="w-full flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200"
                  :class="[
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                  ]"
                >
                  <i
                    class="pi pi-home text-xl"
                    :class="isActive ? 'text-primary' : 'text-gray-500'"
                  ></i>
                  <span
                    class="ml-3 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    :class="isActive ? 'text-primary' : 'text-gray-700'"
                  >
                    返回首页
                  </span>
                </button>
              </router-link>
              <router-link
                v-for="(item, index) in navItems"
                :key="index"
                :to="item.path"
                custom
                v-slot="{ navigate, isActive }"
              >
                <button
                  @click="navigate"
                  class="w-full flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200"
                  :class="[
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                  ]"
                >
                  <i
                    :class="[item.icon, 'text-xl', isActive ? 'text-primary' : 'text-gray-500']"
                  ></i>
                  <span
                    class="ml-3 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    :class="isActive ? 'text-primary' : 'text-gray-700'"
                  >
                    {{ item.name }}
                  </span>
                </button>
              </router-link>
            </nav>
          </div>
        </aside>

        <!-- 主要内容 -->
        <main class="w-full">
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="text-center mb-8">
              <h1 class="text-3xl font-bold mb-3">智能留学规划</h1>
              <p class="text-gray-600 max-w-3xl mx-auto">
                为您量身定制留学规划路线图，合理规划时间与资源，确保顺利达成留学目标。
              </p>
            </div>

            <!-- 倒计时与进度概览 -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <!-- 倒计时 -->
              <div
                class="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-5 shadow-sm"
              >
                <h3 class="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <i class="pi pi-clock text-blue-500"></i>
                  距离出国时间
                </h3>
                <div class="grid grid-cols-4 gap-2">
                  <div class="bg-white rounded-lg p-3 text-center shadow-sm">
                    <div class="text-2xl font-bold text-blue-600">{{ countdown.years }}</div>
                    <div class="text-xs text-gray-500">年</div>
                  </div>
                  <div class="bg-white rounded-lg p-3 text-center shadow-sm">
                    <div class="text-2xl font-bold text-blue-600">{{ countdown.months }}</div>
                    <div class="text-xs text-gray-500">月</div>
                  </div>
                  <div class="bg-white rounded-lg p-3 text-center shadow-sm">
                    <div class="text-2xl font-bold text-blue-600">{{ countdown.weeks }}</div>
                    <div class="text-xs text-gray-500">周</div>
                  </div>
                  <div class="bg-white rounded-lg p-3 text-center shadow-sm">
                    <div class="text-2xl font-bold text-blue-600">{{ countdown.days }}</div>
                    <div class="text-xs text-gray-500">天</div>
                  </div>
                </div>
                <div class="text-center mt-3 text-sm text-gray-500">
                  <div>预计出国时间：{{ departureDate }}</div>
                </div>
              </div>

              <!-- 规划概览 -->
              <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 class="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <i class="pi pi-flag text-green-500"></i>
                  规划进度概览
                </h3>
                <div class="space-y-4">
                  <div>
                    <div class="flex justify-between mb-1 text-sm">
                      <span>整体进度</span>
                      <span class="font-medium">{{ overallProgress }}%</span>
                    </div>
                    <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-gradient-to-r from-green-400 to-green-600"
                        :style="`width: ${overallProgress}%`"
                      ></div>
                    </div>
                  </div>
                  <div v-for="year in planYears" :key="year">
                    <div class="mb-1 flex justify-between text-sm">
                      <span>{{ year }} 年进度</span>
                      <span class="font-medium">{{ yearlyProgress[year] }}%</span>
                    </div>
                    <ProgressBar :value="yearlyProgress[year]" :showValue="false" style="height: 0.5rem" />
                  </div>
                </div>
              </div>

              <!-- 关键节点 -->
              <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 class="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <i class="pi pi-bookmark-fill text-red-500"></i>
                  关键节点
                </h3>
                <div class="space-y-3">
                  <p v-if="!upcomingMilestones.length" class="text-sm text-gray-500">暂无近期任务</p>
                  <div
                    v-for="(milestone, index) in upcomingMilestones"
                    :key="index"
                    class="flex items-start gap-3"
                  >
                    <div
                      class="w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center"
                      :class="getMilestoneTypeClass(milestone.type)"
                    >
                      <i :class="getMilestoneTypeIcon(milestone.type)"></i>
                    </div>
                    <div class="flex-1">
                      <div class="text-sm font-medium">{{ milestone.title }}</div>
                      <div class="text-xs text-gray-500 flex items-center gap-1">
                        <i class="pi pi-calendar text-xs"></i>
                        <span>{{ milestone.date }}</span>
                        <span
                          class="ml-1 px-1.5 py-0.5 text-[10px] rounded-full"
                          :class="
                            milestone.daysLeft <= 30
                              ? 'bg-red-50 text-red-600'
                              : 'bg-blue-50 text-blue-600'
                          "
                        >
                          {{ milestone.daysLeft }}天
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 时间线与规划内容 -->
            <div class="mb-8">
              <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 class="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <i class="pi pi-calendar text-blue-600"></i>
                  留学规划时间线
                </h3>
                <div class="flex flex-wrap items-center gap-2">
                  <label for="expected-departure" class="text-sm text-slate-700">预计出国年月</label>
                  <input id="expected-departure" v-model="departureInput" type="month" :min="firstMonth"
                    class="rounded border border-slate-300 px-2 py-1" />
                  <Button
                    label="导出规划"
                    icon="pi pi-download"
                    class="p-button-outlined p-button-sm"
                    :disabled="!tasks.length"
                    @click="exportPlan"
                  />
                  <Button
                    :label="tasks.length ? '重新规划' : '生成规划'"
                    icon="pi pi-refresh"
                    class="p-button-outlined p-button-sm ml-2"
                    :loading="isRefreshing"
                    @click="refreshPlan"
                  />
                </div>
              </div>

              <!-- 规划时间线 -->
              <div class="timeline-container space-y-8">
                <p v-if="initialLoading" role="status" class="rounded-lg border border-slate-200 p-4 text-slate-600">正在读取规划…</p>
                <p v-else-if="!tasks.length" class="rounded-lg border border-slate-200 p-4 text-slate-600">录入至少六门课程并添加一所心仪院校后，点击右上角「生成规划」即可生成时间线。</p>
                <p v-if="planError" role="alert" class="px-2 text-sm text-red-700">{{ planError }}</p>
                <!-- 按年份展示规划 -->
                <div v-for="year in planYears" :key="year" class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  <div
                    class="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 flex justify-between items-center"
                  >
                    <h3 class="text-lg font-semibold">{{ year }} 年规划</h3>
                  </div>
                  <div class="p-4">
                    <!-- 季度导航 -->
                    <div class="flex mb-4 border-b">
                      <button
                        v-for="quarter in 4"
                        :key="quarter"
                        type="button"
                        class="flex-1 px-3 py-2 text-center"
                        :aria-pressed="selectedQuarters[year] === 'Q' + quarter"
                        :class="selectedQuarters[year] === 'Q' + quarter
                          ? 'border-b-2 border-blue-500 text-blue-700' : 'text-gray-600'"
                        @click="selectedQuarters[year] = 'Q' + quarter"
                      >Q{{ quarter }}</button>
                    </div>

                    <!-- 季度内容 -->
                    <div class="space-y-4">
                      <div
                        v-for="task in getQuarterTasks(year)"
                        :key="task.id"
                        class="border border-gray-100 rounded-lg p-4 hover:shadow-sm transition-shadow"
                      >
                        <div class="flex items-start">
                          <div class="flex items-center h-6 mt-0.5">
                            <Checkbox
                              v-model="task.completed"
                              :binary="true"
                              :aria-label="task.title"
                              :disabled="busyTasks.includes(task.id)"
                              @change="updateTaskStatus(task)"
                            />
                          </div>
                          <div class="ml-3 flex-1">
                            <div
                              class="flex items-start justify-between"
                              :class="{ 'line-through text-gray-400': task.completed }"
                            >
                              <div>
                                <div class="font-medium">{{ task.title }}</div>
                                <div class="text-sm text-gray-500 mt-1">{{ task.description }}</div>
                              </div>
                              <div>
                                <Tag
                                  :value="getTaskPriorityLabel(task.priority)"
                                  :severity="getTaskPrioritySeverity(task.priority)"
                                />
                              </div>
                            </div>

                            <div class="mt-2 flex flex-wrap gap-2">
                              <div class="text-xs text-gray-500 flex items-center gap-1">
                                <i class="pi pi-calendar"></i>
                                <span>截止日期: {{ formatDate(task.deadline) }}</span>
                              </div>
                              <div
                                v-if="!task.completed && getDaysLeft(task.deadline) <= 30"
                                class="text-xs text-red-500 flex items-center gap-1"
                              >
                                <i class="pi pi-exclamation-circle"></i>
                                <span>剩余{{ getDaysLeft(task.deadline) }}天</span>
                              </div>
                            </div>

                            <div class="mt-3 flex flex-wrap gap-2" v-if="task.resources?.length">
                              <div
                                v-for="resource in task.resources"
                                :key="resource.url"
                                class="text-xs bg-blue-50 text-blue-600 rounded-full px-2 py-1 flex items-center gap-1 hover:bg-blue-100 transition-colors"
                              >
                                <i class="pi pi-link"></i>
                                <a :href="resource.url" target="_blank" rel="noopener noreferrer" class="hover:underline">{{
                                  resource.title
                                }}</a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div
                        v-if="getQuarterTasks(year).length === 0"
                        class="text-center py-4 text-gray-500"
                      >
                        当前季度没有规划任务
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <!-- AI建议 -->
            <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-8">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <i class="pi pi-bolt text-blue-600"></i>
                  AI助手建议
                </h3>
                <Button
                  icon="pi pi-refresh"
                  label="获取新建议"
                  text
                  @click="refreshAiSuggestions"
                  :loading="isRefreshingSuggestions"
                />
              </div>

              <div v-if="aiSuggestions.length > 0" class="space-y-4">
                <div
                  v-for="(suggestion, index) in aiSuggestions"
                  :key="index"
                  class="bg-blue-50 rounded-lg p-4 border border-blue-100"
                >
                  <div class="flex items-start">
                    <div
                      class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0"
                    >
                      <i class="pi pi-star-fill text-blue-500"></i>
                    </div>
                    <div class="ml-3">
                      <div class="font-medium text-blue-800 mb-1">{{ suggestion.title }}</div>
                      <div class="text-sm text-gray-700">{{ suggestion.content }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else-if="isRefreshingSuggestions" class="text-center py-8">
                <i class="pi pi-spin pi-spinner text-2xl text-blue-500 mb-3"></i>
                <div class="text-gray-600">正在分析您的规划并生成建议...</div>
              </div>

              <div v-else class="text-center py-8">
                <div class="text-gray-500">暂无AI建议</div>
                <div class="text-sm text-gray-400 mt-2">
                  点击"获取新建议"按钮获取个性化的留学规划建议
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { apiMessage, getData, patchData, postData } from '@/api/apiFactory'
import emitter from '@/utilities/emitter'

// 导航菜单
const navItems = [
  {
    name: '目的地和院校推荐',
    shortName: '目的地推荐',
    icon: 'pi pi-map-marker',
    path: '/nations-recommendation',
  },
  {
    name: '绩点管理',
    icon: 'pi pi-chart-bar',
    path: '/gpa-management',
  },
  {
    name: '智能规划',
    icon: 'pi pi-calendar',
    path: '/intelligent-planning',
  },
]

const today = new Date()
const firstMonth = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0')
const departureInput = ref('')
const plannedDeparture = ref('')
const selectedQuarters = ref<Record<number, string>>({})
// 已生成规划用保存的日期，还没生成时用输入框里选的日期，避免卡片一直显示 0。
const activeDeparture = computed(() => plannedDeparture.value || departureInput.value)
const departureDate = computed(() => activeDeparture.value || '待设置')
const countdown = computed(() => {
  const value = activeDeparture.value
  if (!/^\d{4}-\d{2}$/.test(value)) return { days: 0, weeks: 0, months: 0, years: 0 }
  const [year, month] = value.split('-').map(Number)
  const end = new Date(year, month - 1, 1)
  const remaining = Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86_400_000))
  const months = Math.floor(remaining / 30)
  const rest = remaining % 30
  return { days: rest % 7, weeks: Math.floor(rest / 7), months: months % 12, years: Math.floor(months / 12) }
})

// 任务类型
enum TaskPriority {
  Low = 0,
  Medium = 1,
  High = 2,
  Critical = 3,
}

// 里程碑类型
enum MilestoneType {
  Exam = 'exam',
  Application = 'application',
  Document = 'document',
  Deadline = 'deadline',
  Travel = 'travel',
}

// 里程碑接口
interface Milestone {
  title: string
  date: string
  dateObj: Date
  daysLeft: number
  type: MilestoneType
}

// 任务接口
interface Task {
  id: number
  title: string
  description: string
  year: number
  quarter: string
  deadline: Date
  priority: TaskPriority
  completed: boolean
  resources?: { title: string; url: string }[]
}

// 获取任务优先级标签
const getTaskPriorityLabel = (priority: TaskPriority): string => {
  switch (priority) {
    case TaskPriority.Low:
      return '低优先级'
    case TaskPriority.Medium:
      return '中优先级'
    case TaskPriority.High:
      return '高优先级'
    case TaskPriority.Critical:
      return '紧急'
    default:
      return '未知'
  }
}

// 获取任务优先级样式
const getTaskPrioritySeverity = (priority: TaskPriority): string => {
  switch (priority) {
    case TaskPriority.Low:
      return 'info'
    case TaskPriority.Medium:
      return 'success'
    case TaskPriority.High:
      return 'warning'
    case TaskPriority.Critical:
      return 'danger'
    default:
      return 'info'
  }
}

// 获取里程碑类型图标
const getMilestoneTypeIcon = (type: MilestoneType): string => {
  switch (type) {
    case MilestoneType.Exam:
      return 'pi pi-file-edit text-orange-500'
    case MilestoneType.Application:
      return 'pi pi-send text-blue-500'
    case MilestoneType.Document:
      return 'pi pi-file text-green-500'
    case MilestoneType.Deadline:
      return 'pi pi-clock text-red-500'
    case MilestoneType.Travel:
      return 'pi pi-globe text-purple-500'
    default:
      return 'pi pi-calendar'
  }
}

// 获取里程碑类型样式
const getMilestoneTypeClass = (type: MilestoneType): string => {
  switch (type) {
    case MilestoneType.Exam:
      return 'bg-orange-100 text-orange-500'
    case MilestoneType.Application:
      return 'bg-blue-100 text-blue-500'
    case MilestoneType.Document:
      return 'bg-green-100 text-green-500'
    case MilestoneType.Deadline:
      return 'bg-red-100 text-red-500'
    case MilestoneType.Travel:
      return 'bg-purple-100 text-purple-500'
    default:
      return 'bg-gray-100 text-gray-500'
  }
}

// 格式化日期
const formatDate = (date: Date): string => {
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
}

// 计算剩余天数
const getDaysLeft = (date: Date): number => {
  const now = new Date()
  const diff = date.getTime() - now.getTime()
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)))
}

interface PlanResponse {
  expectedYear: number
  expectedMonth: number
  completedTaskIds: number[]
  plan: { years: { year: number; quarters: { quarter: string; plans: { title: string; content: string; priority: number }[] }[] }[] }
}

const tasks = ref<Task[]>([])
const planYears = computed(() => [...new Set(tasks.value.map((task) => task.year))].sort((a, b) => a - b))
const isRefreshing = ref(false)
const initialLoading = ref(true)
const planError = ref('')
const busyTasks = ref<number[]>([])
const aiSuggestions = ref<{ title: string; content: string }[]>([])
const isRefreshingSuggestions = ref(false)

function percentage(items: Task[]) {
  return items.length ? Math.round(100 * items.filter((task) => task.completed).length / items.length) : 0
}
const overallProgress = computed(() => percentage(tasks.value))
const yearlyProgress = computed(() => Object.fromEntries(
  planYears.value.map((year) => [year, percentage(tasks.value.filter((task) => task.year === year))]),
))

function applyPlan(result: PlanResponse) {
  let id = 0
  plannedDeparture.value = result.expectedYear + '-' + String(result.expectedMonth).padStart(2, '0')
  departureInput.value = plannedDeparture.value
  selectedQuarters.value = {}
  const completed = new Set(result.completedTaskIds)
  tasks.value = result.plan.years.flatMap((year) => year.quarters.flatMap((quarter) => {
    if (!selectedQuarters.value[year.year]) selectedQuarters.value[year.year] = quarter.quarter
    const quarterNumber = Number(quarter.quarter.slice(1))
    const endMonth = year.year === result.expectedYear ? Math.min(quarterNumber * 3, result.expectedMonth) : quarterNumber * 3
    const deadline = new Date(year.year, endMonth, 0)
    return quarter.plans.map((item) => {
      id += 1
      return {
        id, year: year.year, quarter: quarter.quarter, title: item.title, description: item.content, deadline,
        completed: completed.has(id), priority: Math.min(TaskPriority.Critical, item.priority - 1) as TaskPriority,
      }
    })
  }))
}

function getQuarterTasks(year: number) {
  return tasks.value.filter((task) => task.year === year && task.quarter === selectedQuarters.value[year])
}

async function updateTaskStatus(task: Task) {
  const completed = task.completed
  busyTasks.value.push(task.id)
  try {
    await patchData('/ai/plans/', { taskId: task.id, completed })
  } catch (cause) {
    task.completed = !completed
    emitter.emit('show-toast', { severity: 'error', summary: apiMessage(cause), life: 3500 })
  } finally {
    busyTasks.value = busyTasks.value.filter((id) => id !== task.id)
  }
}

async function refreshAiSuggestions() {
  isRefreshingSuggestions.value = true
  try {
    const response = await postData<{ gpaSuggestions: { title: string; content: string }[] }>('/ai/gpa-suggestions/')
    aiSuggestions.value = response.gpaSuggestions
  } catch (cause) {
    emitter.emit('show-toast', { severity: 'error', summary: apiMessage(cause), life: 3500 })
  } finally {
    isRefreshingSuggestions.value = false
  }
}

async function refreshPlan() {
  planError.value = ''
  if (!/^\d{4}-\d{2}$/.test(departureInput.value) || departureInput.value < firstMonth) {
    planError.value = '请选择本月或之后的出国年月。'
    return
  }
  const [expectedYear, expectedMonth] = departureInput.value.split('-').map(Number)
  isRefreshing.value = true
  try {
    applyPlan(await postData<PlanResponse>('/ai/plans/', { expectedYear, expectedMonth }))
    emitter.emit('show-toast', { severity: 'success', summary: '规划已更新', life: 3000 })
  } catch (cause) {
    planError.value = apiMessage(cause)
  } finally {
    isRefreshing.value = false
  }
}

function exportPlan() {
  window.print()
}

const upcomingMilestones = computed<Milestone[]>(() => tasks.value
  .filter((task) => !task.completed && task.deadline.getTime() > Date.now())
  .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
  .slice(0, 3).map((task) => ({
    title: task.title, date: formatDate(task.deadline), dateObj: task.deadline,
    daysLeft: getDaysLeft(task.deadline), type: MilestoneType.Deadline,
  })),
)

onMounted(async () => {
  try {
    const result = await getData<PlanResponse | null>('/ai/plans/')
    if (result) applyPlan(result)
  } catch (cause) {
    planError.value = apiMessage(cause, '规划加载失败。')
  } finally {
    initialLoading.value = false
  }
})
</script>

<style scoped>
/* 左侧导航样式 */
aside {
  transition: all 0.3s ease;
}

aside nav button:hover i {
  transform: translateX(2px);
  transition: transform 0.3s ease;
}

/* 时间线样式 */
.timeline-container {
  position: relative;
}

:deep(.p-checkbox-box.p-highlight) {
  border-color: #4f46e5 !important;
  background: #4f46e5 !important;
}

:deep(.p-tabview-nav) {
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 1rem;
}

:deep(.p-tabview-nav-link) {
  padding: 1rem 1.5rem !important;
}

:deep(.p-tabview-selected .p-tabview-nav-link) {
  border-bottom-color: #4f46e5 !important;
}

:deep(.p-progressbar) {
  height: 0.5rem !important;
  background: #f3f4f6;
}

:deep(.p-progressbar-value) {
  background: #4f46e5;
}

.bg-gradient-to-br {
  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
}
</style>
