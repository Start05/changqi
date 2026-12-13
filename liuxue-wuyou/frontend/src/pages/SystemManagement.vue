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
          <!-- 系统管理卡片 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="text-center mb-8">
              <h1 class="text-3xl font-bold mb-3">系统管理</h1>
              <p class="text-gray-600 max-w-3xl mx-auto">
                查看账号及留学业务数据。
              </p>
            </div>

            <AdminRecords />

            <h2 class="mb-3 text-lg font-semibold text-slate-800">演示监控面板</h2>
            <!-- Tab面板 -->
            <TabView>
              <!-- 系统报告面板 -->
              <TabPanel header="系统报告" value="report">
                <div class="py-4">
                  <!-- 用户活动监控 -->
                  <h3 class="text-xl font-bold text-gray-800 mb-6">用户活动统计</h3>

                  <!-- 用户活动统计图表组 -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <!-- 用户注册数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-user-plus text-blue-500"></i>
                          近5日用户注册数
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="userRegistrationData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>

                    <!-- 发送邮件数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-envelope text-green-500"></i>
                          近5日发送邮件数
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="emailSentData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>

                    <!-- AI回答数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-comments text-purple-500"></i>
                          近5日AI回答留学问题数
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="aiResponseData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>

                    <!-- 推荐目的地数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-map-marker text-yellow-500"></i>
                          近5日AI推荐目的地数
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="destinationRecommendationData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>

                    <!-- 上传课程数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-book text-pink-500"></i>
                          近5日课程信息上传数
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="courseUploadData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>

                    <!-- 用户完成留学规划数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-check-square text-blue-600"></i>
                          近5日用户完成留学规划数量
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="completedPlanData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- 系统数据概览 -->
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <!-- 平均GPA -->
                    <div
                      class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                    >
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-chart-line text-green-500"></i>
                          用户平均GPA
                        </h3>
                      </div>
                      <div class="flex flex-col items-center">
                        <div class="text-5xl font-bold text-green-600 mb-2">{{ averageGPA }}</div>
                        <div class="text-sm text-gray-500">基于{{ totalUsers }}名用户数据</div>
                      </div>
                    </div>

                    <!-- 热门留学目的地 -->
                    <div
                      class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all col-span-2"
                    >
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-map-marker text-red-500"></i>
                          热门留学目的地TOP5
                        </h3>
                      </div>
                      <div class="h-64" style="position: relative">
                        <Chart
                          type="polarArea"
                          :data="topDestinationsData"
                          :options="polarAreaOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- AI功能使用监控 -->
                  <h3 class="text-xl font-bold text-gray-800 mb-6">AI建议功能使用统计</h3>

                  <!-- AI功能统计图表组 -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <!-- GPA提升建议数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-chart-bar text-cyan-500"></i>
                          近5日GPA提升建议数
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="gpaAdviceData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>

                    <!-- 留学规划数统计 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-calendar text-orange-500"></i>
                          近5日生成留学规划数
                        </h3>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="studyPlanData"
                          :options="singleLineOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </TabPanel>

              <!-- 后台状态面板 -->
              <TabPanel header="后台状态" value="status">
                <div class="py-6">
                  <div class="flex items-center justify-between mb-6">
                    <h3 class="text-xl font-bold text-gray-800">服务器实时监控</h3>
                    <div class="flex items-center gap-2">
                      <div class="flex items-center">
                        <span
                          class="inline-block w-3 h-3 rounded-full bg-green-500 pulse-animation mr-2"
                        ></span>
                        <span class="text-sm text-gray-600">系统正常运行中</span>
                      </div>
                      <Button
                        icon="pi pi-refresh"
                        class="p-button-text p-button-sm"
                        @click="refreshServerStats"
                        :loading="isRefreshing"
                      />
                    </div>
                  </div>

                  <!-- CPU和内存使用率卡片 -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <!-- CPU使用率 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-server text-blue-500"></i>
                          CPU使用率 (实时)
                        </h3>
                        <div class="flex items-center gap-2">
                          <span class="py-1 px-2 text-xs rounded-full" :class="cpuStatus.class">{{
                            cpuStatus.text
                          }}</span>
                        </div>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="cpuChartData"
                          :options="realtimeChartOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>

                    <!-- 内存使用率 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-database text-purple-500"></i>
                          系统内存使用
                        </h3>
                        <div class="text-sm font-medium" :class="memoryStatus.class">
                          {{ memoryData.used }} / {{ memoryData.total }} GB
                        </div>
                      </div>
                      <div class="mb-2">
                        <div class="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                          <div
                            class="h-full rounded-full transition-all duration-1000 ease-out"
                            :class="memoryStatus.barClass"
                            :style="`width: ${memoryData.percentage}%`"
                          ></div>
                        </div>
                      </div>
                      <div class="flex justify-between text-xs text-gray-500">
                        <span>可用: {{ (memoryData.total - memoryData.used).toFixed(1) }} GB</span>
                        <span>使用率: {{ memoryData.percentage }}%</span>
                      </div>
                    </div>
                  </div>

                  <!-- Redis内存和数据库IO卡片 -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <!-- Redis内存使用 -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-database text-red-500"></i>
                          Redis内存使用
                        </h3>
                        <span class="text-sm font-medium text-gray-600"
                          >{{ redisData.used }} / {{ redisData.total }} MB</span
                        >
                      </div>
                      <div class="pt-4">
                        <Chart
                          type="bar"
                          :data="redisChartData"
                          :options="redisChartOptions"
                          :height="180"
                        />
                      </div>
                    </div>

                    <!-- 数据库IO -->
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-sync text-green-500"></i>
                          数据库I/O操作 (每秒)
                        </h3>
                        <div class="flex items-center">
                          <span
                            class="inline-block w-2 h-2 rounded-full animate-ping mr-2"
                            :class="dbIoActivity > 50 ? 'bg-orange-500' : 'bg-green-500'"
                          ></span>
                          <span
                            class="text-sm font-medium"
                            :class="dbIoActivity > 50 ? 'text-orange-500' : 'text-green-600'"
                          >
                            {{ dbIoActivity }} ops/s
                          </span>
                        </div>
                      </div>
                      <div class="h-60" style="position: relative">
                        <Chart
                          type="line"
                          :data="dbIoChartData"
                          :options="dbIoChartOptions"
                          style="width: 100%; height: 100%; position: absolute; top: 0; left: 0"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- 系统事件日志 -->
                  <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                      <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <i class="pi pi-list text-gray-700"></i>
                        系统事件日志
                      </h3>
                      <span class="text-xs text-gray-500">最近更新: {{ lastUpdateTime }}</span>
                    </div>
                    <div
                      class="max-h-60 overflow-y-auto custom-scrollbar border border-gray-100 rounded-md"
                    >
                      <ul class="divide-y divide-gray-100">
                        <li
                          v-for="(log, index) in systemLogs"
                          :key="index"
                          class="p-3 hover:bg-gray-50"
                          :class="{ 'animate-highlight': log.isNew }"
                        >
                          <div class="flex items-center justify-between">
                            <div class="flex items-center">
                              <i :class="[log.icon, log.iconClass, 'mr-3 text-lg']"></i>
                              <div>
                                <p class="text-sm font-medium text-gray-800">{{ log.message }}</p>
                                <p class="text-xs text-gray-500">{{ log.timestamp }}</p>
                              </div>
                            </div>
                            <span class="px-2 py-1 text-xs rounded-full" :class="log.statusClass">
                              {{ log.status }}
                            </span>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </TabPanel>
            </TabView>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import Chart from 'primevue/chart'
import AdminRecords from '@/partials/AdminRecords.vue'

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
  {
    name: '系统管理',
    icon: 'pi pi-cog',
    path: '/system-management',
  },
]

// 近5日日期标签
const last5Days = (() => {
  const days = []
  for (let i = 4; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    days.push(`${date.getMonth() + 1}月${date.getDate()}日`)
  }
  return days
})()

// 用户注册数据
const userRegistrationData = {
  labels: last5Days,
  datasets: [
    {
      label: '用户注册数',
      data: [11, 42, 12, 3, 21],
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      tension: 0.4,
      fill: true,
    },
  ],
}

// 发送邮件数据
const emailSentData = {
  labels: last5Days,
  datasets: [
    {
      label: '发送邮件数',
      data: [25, 38, 42, 35, 48],
      borderColor: 'rgb(16, 185, 129)',
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
      tension: 0.4,
      fill: true,
    },
  ],
}

// AI回答数据
const aiResponseData = {
  labels: last5Days,
  datasets: [
    {
      label: 'AI回答数',
      data: [101, 692, 426, 896, 413],
      borderColor: 'rgb(139, 92, 246)',
      backgroundColor: 'rgba(139, 92, 246, 0.2)',
      tension: 0.4,
      fill: true,
    },
  ],
}

// 推荐目的地数据
const destinationRecommendationData = {
  labels: last5Days,
  datasets: [
    {
      label: '推荐目的地数',
      data: [33, 69, 15, 196, 133],
      borderColor: 'rgb(245, 158, 11)',
      backgroundColor: 'rgba(245, 158, 11, 0.2)',
      tension: 0.4,
      fill: true,
    },
  ],
}

// 上传课程数据
const courseUploadData = {
  labels: last5Days,
  datasets: [
    {
      label: '上传课程数',
      data: [30, 42, 38, 45, 52],
      borderColor: 'rgb(236, 72, 153)',
      backgroundColor: 'rgba(236, 72, 153, 0.2)',
      tension: 0.4,
      fill: true,
    },
  ],
}

// GPA提升建议数据
const gpaAdviceData = {
  labels: last5Days,
  datasets: [
    {
      label: 'GPA提升建议数',
      data: [8, 12, 15, 18, 22],
      borderColor: 'rgb(6, 182, 212)',
      backgroundColor: 'rgba(6, 182, 212, 0.2)',
      tension: 0.4,
      fill: true,
      borderWidth: 3,
    },
  ],
}

// 留学规划数据
const studyPlanData = {
  labels: last5Days,
  datasets: [
    {
      label: '留学规划数',
      data: [5, 8, 10, 12, 15],
      borderColor: 'rgb(249, 115, 22)',
      backgroundColor: 'rgba(249, 115, 22, 0.2)',
      tension: 0.4,
      fill: true,
      borderWidth: 3,
    },
  ],
}

// 用户完成留学规划数据
const completedPlanData = {
  labels: last5Days,
  datasets: [
    {
      label: '完成留学规划数量',
      data: [4, 6, 9, 8, 12],
      borderColor: 'rgb(79, 70, 229)',
      backgroundColor: 'rgba(79, 70, 229, 0.2)',
      tension: 0.4,
      fill: true,
    },
  ],
}

// 热门留学目的地数据
const topDestinationsData = {
  labels: ['美国', '英国', '澳大利亚', '加拿大', '日本'],
  datasets: [
    {
      data: [360, 255, 196, 130, 89],
      backgroundColor: [
        'rgba(255, 99, 132, 0.7)',
        'rgba(54, 162, 235, 0.7)',
        'rgba(255, 206, 86, 0.7)',
        'rgba(75, 192, 192, 0.7)',
        'rgba(153, 102, 255, 0.7)',
      ],
      borderColor: [
        'rgb(255, 99, 132)',
        'rgb(54, 162, 235)',
        'rgb(255, 206, 86)',
        'rgb(75, 192, 192)',
        'rgb(153, 102, 255)',
      ],
      borderWidth: 1,
    },
  ],
}

// 系统统计数据
const totalUsers = ref(89)
const averageGPA = ref(3.42)

// 单折线图表配置
const singleLineOptions = {
  plugins: {
    legend: {
      display: false, // 单折线图不需要图例
    },
    tooltip: {
      mode: 'index',
      intersect: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        display: true,
        drawBorder: false,
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
  elements: {
    point: {
      radius: 4,
      hoverRadius: 6,
    },
    line: {
      borderWidth: 3,
    },
  },
  responsive: true,
  maintainAspectRatio: false,
}

// Polar Area图表配置
const polarAreaOptions = {
  plugins: {
    legend: {
      position: 'right',
      labels: {
        usePointStyle: true,
      },
    },
    title: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label: function (context: { label: string; raw: number }) {
          return `${context.label}: ${context.raw}人 (${((context.raw / 132) * 100).toFixed(1)}%)`
        },
      },
    },
  },
  responsive: true,
  maintainAspectRatio: false,
}

// 后台状态模拟数据
const cpuUsage = ref([12, 15, 11, 14, 16, 13, 17, 15, 12, 14])
const cpuLabels = ref(['', '', '', '', '', '', '', '', '', '现在'])
const cpuChartData = computed(() => {
  return {
    labels: cpuLabels.value,
    datasets: [
      {
        label: 'CPU使用率 (%)',
        data: cpuUsage.value,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        tension: 0.3,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
      },
    ],
  }
})

// CPU状态提示
const cpuStatus = computed(() => {
  const lastValue = cpuUsage.value[cpuUsage.value.length - 1]
  if (lastValue < 50) {
    return { text: '正常', class: 'bg-green-100 text-green-800' }
  } else if (lastValue < 80) {
    return { text: '适中', class: 'bg-yellow-100 text-yellow-800' }
  } else {
    return { text: '高负载', class: 'bg-red-100 text-red-800' }
  }
})

// 内存使用数据
const memoryData = ref({
  used: 5.5,
  total: 16.0,
  percentage: 34,
})

// 内存状态提示
const memoryStatus = computed(() => {
  if (memoryData.value.percentage < 50) {
    return { class: 'text-green-600', barClass: 'bg-green-500' }
  } else if (memoryData.value.percentage < 80) {
    return { class: 'text-yellow-600', barClass: 'bg-yellow-500' }
  } else {
    return { class: 'text-red-600', barClass: 'bg-red-500' }
  }
})

// Redis内存使用数据
const redisData = ref({
  used: 256,
  total: 512,
  percentage: 50,
  keys: 12584,
})

const redisChartData = ref({
  labels: ['字符串', '哈希', '列表', 'Set集合', 'Sorted Set'],
  datasets: [
    {
      label: '内存使用 (MB)',
      data: [82, 65, 32, 45, 32],
      backgroundColor: [
        'rgba(255, 99, 132, 0.7)',
        'rgba(54, 162, 235, 0.7)',
        'rgba(255, 206, 86, 0.7)',
        'rgba(75, 192, 192, 0.7)',
        'rgba(153, 102, 255, 0.7)',
      ],
      borderWidth: 1,
    },
  ],
})

// Redis图表配置
const redisChartOptions = {
  indexAxis: 'y',
  plugins: {
    legend: { display: false },
  },
  scales: {
    x: { beginAtZero: true },
    y: { grid: { display: false } },
  },
  animation: {
    duration: 1000,
  },
  responsive: true,
  maintainAspectRatio: false,
}

// 数据库IO数据
const dbIoActivity = ref(28)
const dbIoHistory = ref([18, 25, 22, 30, 15, 28, 35, 25, 30, 28])
const dbIoLabels = ref(['', '', '', '', '', '', '', '', '', '现在'])
const dbIoChartData = computed(() => {
  return {
    labels: dbIoLabels.value,
    datasets: [
      {
        label: '读操作',
        data: dbIoHistory.value.map((v) => Math.round(v * 0.7)),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        tension: 0.4,
        fill: true,
        borderWidth: 2,
      },
      {
        label: '写操作',
        data: dbIoHistory.value.map((v) => Math.round(v * 0.3)),
        borderColor: 'rgb(245, 158, 11)',
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        tension: 0.4,
        fill: true,
        borderWidth: 2,
      },
    ],
  }
})

// 数据库IO图表配置
const dbIoChartOptions = {
  plugins: {
    tooltip: {
      mode: 'index',
      intersect: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        display: true,
        drawBorder: false,
      },
      stacked: true,
    },
    x: {
      grid: {
        display: false,
      },
      stacked: true,
    },
  },
  elements: {
    point: {
      radius: 0,
      hoverRadius: 4,
    },
  },
  responsive: true,
  maintainAspectRatio: false,
}

// 实时图表选项
const realtimeChartOptions = {
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
      grid: {
        display: true,
        drawBorder: false,
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
  elements: {
    point: {
      radius: 0,
      hoverRadius: 4,
    },
    line: {
      borderWidth: 2,
    },
  },
  animation: {
    duration: 800, // 动画持续时间为800毫秒
    easing: 'easeOutQuart',
  },
  responsive: true,
  maintainAspectRatio: false,
}

// 系统日志
const systemLogs = ref([
  {
    message: '系统启动完成',
    timestamp: '今天 08:00:12',
    status: '成功',
    statusClass: 'bg-green-100 text-green-800',
    icon: 'pi pi-check-circle',
    iconClass: 'text-green-500',
    isNew: false,
  },
  {
    message: '数据库连接池扩容',
    timestamp: '今天 09:15:45',
    status: '信息',
    statusClass: 'bg-blue-100 text-blue-800',
    icon: 'pi pi-info-circle',
    iconClass: 'text-blue-500',
    isNew: false,
  },
  {
    message: 'Redis缓存清理完成',
    timestamp: '今天 10:23:12',
    status: '信息',
    statusClass: 'bg-blue-100 text-blue-800',
    icon: 'pi pi-info-circle',
    iconClass: 'text-blue-500',
    isNew: false,
  },
])

// 刷新状态
const isRefreshing = ref(false)
const lastUpdateTime = ref('今天 ' + new Date().toLocaleTimeString())

// 刷新服务器统计数据
function refreshServerStats() {
  isRefreshing.value = true
  setTimeout(() => {
    updateCpuUsage()
    updateMemoryUsage()
    updateRedisData()
    updateDbIoActivity()
    addSystemLog()
    lastUpdateTime.value = '今天 ' + new Date().toLocaleTimeString()
    isRefreshing.value = false
  }, 600)
}

// 更新CPU使用率
function updateCpuUsage() {
  const newValue = Math.floor(Math.random() * 10) + 10 // 40-75之间的随机数
  // 创建新数组而不是修改原数组，以确保响应式更新
  cpuUsage.value = [...cpuUsage.value.slice(1), newValue]
}

// 更新内存使用率
function updateMemoryUsage() {
  const newUsed = (Math.random() * 0.4 + 5.3).toFixed(1) // 4-8之间的随机数
  memoryData.value = {
    used: Number(newUsed),
    total: 16.0,
    percentage: Math.round((Number(newUsed) / 16.0) * 100),
  }
}

// 更新Redis数据
function updateRedisData() {
  const newUsed = Math.floor(Math.random() * 150) + 200 // 200-350之间的随机数
  redisData.value = {
    used: newUsed,
    total: 512,
    percentage: Math.round((newUsed / 512) * 100),
    keys: Math.floor(Math.random() * 3000) + 10000,
  }

  // 更新图表数据
  redisChartData.value = {
    labels: ['字符串', '哈希', '列表', 'Set集合', 'Sorted Set'],
    datasets: [
      {
        label: '内存使用 (MB)',
        data: [
          Math.round(newUsed * 0.32),
          Math.round(newUsed * 0.25),
          Math.round(newUsed * 0.12),
          Math.round(newUsed * 0.18),
          Math.round(newUsed * 0.13),
        ],
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)',
        ],
        borderWidth: 1,
      },
    ],
  }
}

// 更新数据库IO活动
function updateDbIoActivity() {
  const newValue = Math.floor(Math.random() * 30) + 15 // 15-45之间的随机数
  dbIoActivity.value = newValue
  // 创建新数组而不是修改原数组，以确保响应式更新
  dbIoHistory.value = [...dbIoHistory.value.slice(1), newValue]
}

// 添加系统日志
function addSystemLog() {
  const actions = [
    '用户认证成功',
    '定时任务执行完成',
    '系统备份已创建',
    'API请求速率限制触发',
    '缓存刷新完成',
    '数据库连接池扩容',
  ]

  const statuses = [
    {
      text: '成功',
      class: 'bg-green-100 text-green-800',
      icon: 'pi pi-check-circle',
      iconClass: 'text-green-500',
    },
    {
      text: '信息',
      class: 'bg-blue-100 text-blue-800',
      icon: 'pi pi-info-circle',
      iconClass: 'text-blue-500',
    },
    {
      text: '警告',
      class: 'bg-yellow-100 text-yellow-800',
      icon: 'pi pi-exclamation-triangle',
      iconClass: 'text-yellow-500',
    },
  ]

  const randomAction = actions[Math.floor(Math.random() * actions.length)]
  const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]

  const newLog = {
    message: randomAction,
    timestamp: '刚刚',
    status: randomStatus.text,
    statusClass: randomStatus.class,
    icon: randomStatus.icon,
    iconClass: randomStatus.iconClass,
    isNew: true,
  }

  systemLogs.value.unshift(newLog)
  if (systemLogs.value.length > 10) {
    systemLogs.value.pop()
  }

  // 2秒后移除新项目高亮
  setTimeout(() => {
    if (systemLogs.value[0] === newLog) {
      systemLogs.value[0].isNew = false
    }
  }, 2000)
}

// 自动更新定时器
let autoUpdateTimer: number | null = null

// 组件挂载时启动自动更新
onMounted(() => {
  // 初始刷新
  refreshServerStats()

  // 设置自动更新定时器 (每5秒更新一次)
  autoUpdateTimer = setInterval(() => {
    updateCpuUsage()
    updateMemoryUsage()
    updateDbIoActivity()

    // 有25%概率更新Redis数据和添加日志
    if (Math.random() < 0.25) {
      updateRedisData()
      addSystemLog()
      lastUpdateTime.value = '今天 ' + new Date().toLocaleTimeString()
    }
  }, 5000)
})

// 组件卸载时清除定时器
onBeforeUnmount(() => {
  if (autoUpdateTimer) {
    clearInterval(autoUpdateTimer)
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

:deep(.p-chart) {
  width: 100% !important;
  height: 100% !important;
}

.pulse-animation {
  animation: pulse 2s infinite;
}

.animate-highlight {
  animation: highlight 2s ease-out;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(34, 197, 94, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0);
  }
}

@keyframes highlight {
  0% {
    background-color: rgba(59, 130, 246, 0.1);
  }
  100% {
    background-color: transparent;
  }
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 8px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 8px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
