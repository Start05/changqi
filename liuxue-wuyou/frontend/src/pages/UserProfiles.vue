<template>
  <div
    class="flex flex-col min-h-screen bg-[#F9FAFB] overflow-hidden supports-[overflow:clip]:overflow-clip"
  >
    <!-- 整体布局，模仿GpaManagement的风格 -->
    <div class="w-full flex justify-center">
      <div class="w-[80%] mx-auto flex gap-8 py-8">
        <!-- 左侧导航 -->
        <aside
          class="absolute left-0 top-1/2 -translate-y-1/2 w-16 hover:w-52 transition-all duration-300 group z-20"
        >
          <div class="bg-white rounded-xl shadow-sm p-3 overflow-hidden">
            <nav class="space-y-2">
              <!-- 点击后回到首页 -->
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
            </nav>
          </div>
        </aside>

        <!-- 主要内容部分 -->
        <main class="w-full">
          <!-- 过滤筛选表单 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <h2 class="text-xl font-bold mb-4">用户画像检索</h2>
            <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
              <!-- 专业分类 -->
              <Dropdown
                v-model="selectedMajorCategory"
                :options="majorCategories"
                class="w-full"
                placeholder="专业分类"
                optionLabel="label"
                optionValue="value"
              />
              <!-- 预算分类 -->
              <Dropdown
                v-model="selectedBudgetCategory"
                :options="budgetCategories"
                class="w-full"
                placeholder="预算分类"
                optionLabel="label"
                optionValue="value"
              />
              <!-- 地区分类 -->
              <Dropdown
                v-model="selectedRegionCategory"
                :options="regionCategories"
                class="w-full"
                placeholder="地区分类"
                optionLabel="label"
                optionValue="value"
              />
              <!-- 目标学位 -->
              <Dropdown
                v-model="selectedDegreeCategory"
                :options="degreeCategories"
                class="w-full"
                placeholder="目标学位"
                optionLabel="label"
                optionValue="value"
              />
              <!-- 语言是否通过 -->
              <Dropdown
                v-model="selectedLanguagePass"
                :options="languagePassCategories"
                class="w-full"
                placeholder="语言是否通过"
                optionLabel="label"
                optionValue="value"
              />
            </div>
            <div class="mt-4">
              <Button
                label="搜索"
                icon="pi pi-search"
                class="p-button-outlined"
                @click="filterUsers"
              />
              <Button label="重置" icon="pi pi-times" class="ml-2" @click="resetFilters" />
            </div>
          </div>

          <!-- 用户简要信息列表 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6">
            <h3 class="text-lg font-bold mb-4">用户列表</h3>
            <div class="space-y-4">
              <!-- 使用分页后的用户循环 -->
              <div
                v-for="(user, index) in paginatedUsers"
                :key="index"
                class="border border-gray-200 rounded-md p-3 flex justify-between items-center cursor-pointer hover:shadow-sm transition"
                @click="showUserDetail(user)"
              >
                <div>
                  <div class="font-semibold">{{ user.username }}</div>
                  <div class="text-sm text-gray-600">{{ user.email }}</div>
                </div>
                <div class="text-sm text-gray-500">最后登录: {{ user.lastLogin }}</div>
              </div>
            </div>

            <!-- 分页器 -->
            <Paginator
              :rows="rows"
              :totalRecords="filteredUsers.length"
              :first="first"
              @page="onPageChange"
              :rowsPerPageOptions="[3, 5, 10, 20]"
              class="mt-4"
            />
          </div>
        </main>
      </div>
    </div>

    <!-- 查看详情对话框 -->
    <Dialog
      v-model:visible="detailDialogVisible"
      :header="`查看 ${detailUser?.username || ''} 详情`"
      modal
      :style="{ width: '600px' }"
    >
      <div class="space-y-4">
        <div class="flex flex-wrap gap-4">
          <div class="w-full md:w-1/2">
            <strong>专业分类:</strong> {{ detailUser?.majorCategory || '无' }}
          </div>
          <div class="w-full md:w-1/2">
            <strong>预算分类:</strong> {{ detailUser?.budgetCategory || '无' }}
          </div>
          <div class="w-full md:w-1/2">
            <strong>地区分类:</strong> {{ detailUser?.regionCategory || '无' }}
          </div>
          <div class="w-full md:w-1/2">
            <strong>目标学位:</strong> {{ detailUser?.degreeCategory || '无' }}
          </div>
          <div class="w-full md:w-1/2">
            <strong>语言通过:</strong> {{ detailUser?.languagePass || '无' }}
          </div>
        </div>

        <hr />

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- 可能为空的数据，直接用“无”替代 -->
          <div><strong>当前专业:</strong> {{ detailUser?.currentMajor || '无' }}</div>
          <div>
            <strong>欲申请专业:</strong>
            <span v-if="detailUser?.desiredMajors?.length">
              {{ detailUser?.desiredMajors.join('、') }}
            </span>
            <span v-else>无</span>
          </div>
          <div><strong>当前教育背景:</strong> {{ detailUser?.currentEducation || '无' }}</div>
          <div><strong>目标学历:</strong> {{ detailUser?.targetDegree || '无' }}</div>
          <div>
            <strong>语言偏好:</strong>
            <span v-if="detailUser?.languagePreferences?.length">
              {{ detailUser?.languagePreferences.join('、') }}
            </span>
            <span v-else>无</span>
          </div>
          <div><strong>最高预算:</strong> {{ detailUser?.maxBudget || '无' }}</div>
          <div><strong>最低预算:</strong> {{ detailUser?.minBudget || '无' }}</div>
          <div><strong>最长学制(月):</strong> {{ detailUser?.maxStudyLength || '无' }}</div>
          <div><strong>最短学制(月):</strong> {{ detailUser?.minStudyLength || '无' }}</div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Paginator from 'primevue/paginator'
import emitter from '@/utilities/emitter' // 如需使用弹窗提示

interface UserProfile {
  username: string
  email: string
  lastLogin: string
  majorCategory?: string
  budgetCategory?: string
  regionCategory?: string
  degreeCategory?: string
  languagePass?: string
  currentMajor?: string
  desiredMajors?: string[]
  currentEducation?: string
  targetDegree?: string
  languagePreferences?: string[]
  maxBudget?: number
  minBudget?: number
  maxStudyLength?: number
  minStudyLength?: number
}

// 下拉选项
const majorCategories = [
  { label: '文科', value: '文科' },
  { label: '理科', value: '理科' },
  { label: '工科', value: '工科' },
  { label: '艺术', value: '艺术' },
  { label: '音乐', value: '音乐' },
  { label: '商科', value: '商科' },
  { label: '医科', value: '医科' },
]
const budgetCategories = [
  { label: '高预算', value: '高预算' },
  { label: '中预算', value: '中预算' },
  { label: '低预算', value: '低预算' },
]
const regionCategories = [
  { label: '英澳', value: '英澳' },
  { label: '欧洲小语言地区', value: '欧洲小语言地区' },
  { label: '东南亚', value: '东南亚' },
  { label: '北美', value: '北美' },
  { label: '俄罗斯', value: '俄罗斯' },
]
const degreeCategories = [
  { label: '本科', value: '本科' },
  { label: '硕士', value: '硕士' },
  { label: '博士', value: '博士' },
]
const languagePassCategories = [
  { label: '已通过', value: '已通过' },
  { label: '未通过', value: '未通过' },
]

// 下拉框绑定的变量
const selectedMajorCategory = ref<string | null>(null)
const selectedBudgetCategory = ref<string | null>(null)
const selectedRegionCategory = ref<string | null>(null)
const selectedDegreeCategory = ref<string | null>(null)
const selectedLanguagePass = ref<string | null>(null)

// 模拟用户数据
const allUsers = ref<UserProfile[]>([
  {
    username: 'admin',
    email: 'admin@example.com',
    lastLogin: '2025-06-05 14:23',
    majorCategory: '理科',
    budgetCategory: '高预算',
    regionCategory: '北美',
    degreeCategory: '硕士',
    languagePass: '已通过',
    currentMajor: '计算机科学',
    desiredMajors: ['数据科学', '人工智能'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语'],
    maxBudget: 800000,
    minBudget: 300000,
    maxStudyLength: 24,
    minStudyLength: 12,
  },
  {
    username: 'user123',
    email: 'user123@example.com',
    lastLogin: '2025-06-10 09:11',
    majorCategory: '艺术',
    budgetCategory: '低预算',
    regionCategory: '东南亚',
    degreeCategory: '本科',
    languagePass: '未通过',
    currentEducation: '专科',
  },
  {
    username: 'alice',
    email: 'alice@school.edu',
    lastLogin: '2025-05-30 17:50',
    majorCategory: '文科',
    regionCategory: '英澳',
    currentMajor: '英语文学',
    desiredMajors: ['传媒'],
    targetDegree: '本科',
  },
  {
    username: 'bob',
    email: 'bob@study.co',
    lastLogin: '2025-06-20 19:10',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '俄罗斯',
    degreeCategory: '博士',
    languagePreferences: ['英语', '俄语'],
    currentEducation: '硕士',
    desiredMajors: ['机械工程', '材料学'],
    maxBudget: 1000000,
    minBudget: 500000,
  },
  {
    username: 'charlie',
    email: 'charlie@example.org',
    lastLogin: '2025-06-26 12:00',
    majorCategory: '商科',
    budgetCategory: '中预算',
    regionCategory: '北美',
    degreeCategory: '本科',
    languagePass: '已通过',
    currentMajor: '国际贸易',
    desiredMajors: ['市场营销'],
    currentEducation: '专科',
    targetDegree: '本科',
    languagePreferences: ['英语'],
    maxBudget: 600000,
    minBudget: 200000,
  },
  {
    username: 'diana',
    email: 'diana@musicpro.net',
    lastLogin: '2025-06-15 08:40',
    majorCategory: '音乐',
    budgetCategory: '高预算',
    regionCategory: '英澳',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '声乐表演',
    desiredMajors: ['音乐制作'],
    currentEducation: '本科',
    maxBudget: 900000,
    minBudget: 500000,
    maxStudyLength: 30,
  },
  {
    username: 'ethan',
    email: 'ethan@medic.edu',
    lastLogin: '2025-05-28 10:05',
    majorCategory: '医科',
    budgetCategory: '中预算',
    regionCategory: '欧洲小语言地区',
    degreeCategory: '博士',
    languagePass: '已通过',
    currentMajor: '临床医学',
    desiredMajors: ['神经学', '免疫学'],
    currentEducation: '硕士',
    targetDegree: '博士',
    languagePreferences: ['英语', '德语'],
    maxStudyLength: 48,
  },
  {
    username: 'fiona',
    email: 'fiona@designhub.io',
    lastLogin: '2025-06-19 18:25',
    majorCategory: '艺术',
    budgetCategory: '中预算',
    regionCategory: '北美',
    degreeCategory: '硕士',
    languagePass: '已通过',
    currentMajor: '平面设计',
    desiredMajors: ['交互设计', '动画设计'],
    currentEducation: '本科',
    languagePreferences: ['英语'],
    minBudget: 150000,
    maxBudget: 500000,
  },
  {
    username: 'george',
    email: 'george@biz.co',
    lastLogin: '2025-06-25 21:15',
    majorCategory: '商科',
    budgetCategory: '低预算',
    regionCategory: '东南亚',
    degreeCategory: '本科',
    languagePass: '未通过',
    currentMajor: '财务管理',
    targetDegree: '本科',
    languagePreferences: ['英语', '泰语'],
    maxBudget: 200000,
    minBudget: 100000,
  },
  {
    username: 'helen',
    email: 'helen@artstew.io',
    lastLogin: '2025-05-19 06:45',
    majorCategory: '艺术',
    regionCategory: '英澳',
    degreeCategory: '本科',
    languagePass: '已通过',
    currentMajor: '插画',
    desiredMajors: ['油画', '艺术史'],
    currentEducation: '专科',
    languagePreferences: ['英语'],
    maxBudget: 400000,
    minBudget: 150000,
  },
  {
    username: 'ivan',
    email: 'ivan@techland.org',
    lastLogin: '2025-06-22 13:50',
    majorCategory: '工科',
    regionCategory: '北美',
    currentMajor: '电气工程',
    desiredMajors: ['自动化控制', '机器人学'],
    currentEducation: '本科',
    minStudyLength: 9,
  },
  {
    username: 'judy',
    email: 'judy@healthpro.org',
    lastLogin: '2025-06-18 11:20',
    majorCategory: '医科',
    budgetCategory: '低预算',
    regionCategory: '东南亚',
    languagePass: '未通过',
    currentMajor: '护理专业',
    targetDegree: '硕士',
    minBudget: 200000,
    maxBudget: 300000,
  },
  {
    username: 'ken',
    email: 'ken@musicroad.com',
    lastLogin: '2025-06-17 14:05',
    majorCategory: '音乐',
    budgetCategory: '中预算',
    regionCategory: '英澳',
    degreeCategory: '本科',
    currentMajor: '作曲',
    desiredMajors: ['作曲', '音乐教育'],
    currentEducation: '专科',
    languagePreferences: ['英语'],
    maxBudget: 600000,
    minBudget: 250000,
  },
  {
    username: 'linda',
    email: 'linda@bioedge.net',
    lastLogin: '2025-06-10 19:30',
    majorCategory: '理科',
    regionCategory: '欧洲小语言地区',
    degreeCategory: '博士',
    currentMajor: '生物工程',
    desiredMajors: ['基因学', '生化技术'],
    currentEducation: '硕士',
    languagePass: '已通过',
    languagePreferences: ['英语', '瑞典语'],
  },
  {
    username: 'mark',
    email: 'mark@engineer.edu',
    lastLogin: '2025-06-12 09:30',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '北美',
    degreeCategory: '硕士',
    languagePass: '已通过',
    currentMajor: '机械工程',
    desiredMajors: ['机械设计制造', '机器人工程'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语'],
    maxBudget: 850000,
    minBudget: 450000,
    maxStudyLength: 24,
    minStudyLength: 18,
  },
  {
    username: 'nathan',
    email: 'nathan@tech.edu',
    lastLogin: '2025-06-08 16:45',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '英澳',
    degreeCategory: '博士',
    languagePass: '已通过',
    currentMajor: '土木工程',
    desiredMajors: ['结构工程', '桥梁工程'],
    currentEducation: '硕士',
    targetDegree: '博士',
    languagePreferences: ['英语'],
    maxBudget: 700000,
    minBudget: 400000,
    maxStudyLength: 48,
    minStudyLength: 36,
  },
  {
    username: 'olivia',
    email: 'olivia@structure.org',
    lastLogin: '2025-06-21 10:15',
    majorCategory: '工科',
    budgetCategory: '低预算',
    regionCategory: '东南亚',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '建筑学',
    desiredMajors: ['建筑设计', '城市规划'],
    currentEducation: '本科',
    languagePreferences: ['英语', '泰语'],
    maxBudget: 350000,
    minBudget: 180000,
  },
  {
    username: 'paul',
    email: 'paul@coding.net',
    lastLogin: '2025-06-15 21:20',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '北美',
    degreeCategory: '硕士',
    languagePass: '已通过',
    currentMajor: '软件工程',
    desiredMajors: ['计算机科学', '人工智能'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语'],
    maxBudget: 650000,
    minBudget: 300000,
    maxStudyLength: 24,
    minStudyLength: 12,
  },
  {
    username: 'quinn',
    email: 'quinn@circuit.edu',
    lastLogin: '2025-05-25 08:30',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '俄罗斯',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '电子工程',
    desiredMajors: ['微电子技术', '集成电路设计'],
    currentEducation: '本科',
    maxBudget: 750000,
    minBudget: 400000,
  },
  {
    username: 'ryan',
    email: 'ryan@aerospace.org',
    lastLogin: '2025-06-19 12:40',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '北美',
    degreeCategory: '博士',
    languagePass: '已通过',
    currentMajor: '航空航天工程',
    desiredMajors: ['航空动力学', '飞行器设计'],
    currentEducation: '硕士',
    targetDegree: '博士',
    languagePreferences: ['英语'],
    maxBudget: 950000,
    minBudget: 600000,
    maxStudyLength: 60,
    minStudyLength: 48,
  },
  {
    username: 'sophia',
    email: 'sophia@chemical.net',
    lastLogin: '2025-06-14 17:35',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '欧洲小语言地区',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '化学工程',
    desiredMajors: ['生物化工', '高分子材料'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语', '德语'],
    maxBudget: 550000,
    minBudget: 300000,
  },
  {
    username: 'tyler',
    email: 'tyler@nuclear.edu',
    lastLogin: '2025-06-03 11:25',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '英澳',
    degreeCategory: '博士',
    languagePass: '已通过',
    currentMajor: '核工程',
    desiredMajors: ['核能应用', '放射医学工程'],
    currentEducation: '硕士',
    targetDegree: '博士',
    languagePreferences: ['英语'],
    maxBudget: 900000,
    minBudget: 500000,
    maxStudyLength: 54,
    minStudyLength: 36,
  },
  {
    username: 'uma',
    email: 'uma@env.org',
    lastLogin: '2025-06-22 14:05',
    majorCategory: '工科',
    budgetCategory: '低预算',
    regionCategory: '东南亚',
    degreeCategory: '本科',
    languagePass: '未通过',
    currentMajor: '环境工程',
    currentEducation: '专科',
    targetDegree: '本科',
    languagePreferences: ['英语', '马来语'],
    maxBudget: 250000,
    minBudget: 150000,
  },
  {
    username: 'victor',
    email: 'victor@materials.edu',
    lastLogin: '2025-06-11 09:55',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '北美',
    degreeCategory: '硕士',
    languagePass: '已通过',
    currentMajor: '材料科学',
    desiredMajors: ['纳米材料', '复合材料'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语'],
    maxBudget: 600000,
    minBudget: 350000,
    maxStudyLength: 24,
    minStudyLength: 18,
  },
  {
    username: 'wendy',
    email: 'wendy@automation.net',
    lastLogin: '2025-06-16 15:40',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '欧洲小语言地区',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '自动化',
    desiredMajors: ['智能控制', '工业机器人'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语', '法语'],
    maxBudget: 550000,
    minBudget: 300000,
  },
  {
    username: 'xavier',
    email: 'xavier@energy.org',
    lastLogin: '2025-05-29 13:20',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '英澳',
    degreeCategory: '博士',
    languagePass: '已通过',
    currentMajor: '能源与动力工程',
    desiredMajors: ['新能源技术', '可持续能源系统'],
    currentEducation: '硕士',
    targetDegree: '博士',
    languagePreferences: ['英语'],
    maxBudget: 850000,
    minBudget: 500000,
    maxStudyLength: 48,
    minStudyLength: 36,
  },
  {
    username: 'yvonne',
    email: 'yvonne@bioeng.edu',
    lastLogin: '2025-06-24 10:30',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '北美',
    degreeCategory: '硕士',
    languagePass: '已通过',
    currentMajor: '生物工程',
    desiredMajors: ['生物医学工程', '组织工程'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语'],
    maxBudget: 750000,
    minBudget: 450000,
    maxStudyLength: 24,
    minStudyLength: 18,
  },
  {
    username: 'zack',
    email: 'zack@transport.net',
    lastLogin: '2025-06-13 16:10',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '俄罗斯',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '交通运输工程',
    desiredMajors: ['智能交通系统', '轨道交通'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语', '俄语'],
    maxBudget: 500000,
    minBudget: 250000,
  },
  {
    username: 'adam',
    email: 'adam@robotics.org',
    lastLogin: '2025-06-17 11:05',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '英澳',
    degreeCategory: '博士',
    languagePass: '已通过',
    currentMajor: '机器人工程',
    desiredMajors: ['人工智能', '计算机视觉'],
    currentEducation: '硕士',
    targetDegree: '博士',
    languagePreferences: ['英语'],
    maxBudget: 900000,
    minBudget: 600000,
    maxStudyLength: 48,
    minStudyLength: 36,
  },
  {
    username: 'betty',
    email: 'betty@vehicle.net',
    lastLogin: '2025-06-05 15:25',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '欧洲小语言地区',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '车辆工程',
    desiredMajors: ['新能源汽车', '智能驾驶'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语', '德语'],
    maxBudget: 580000,
    minBudget: 320000,
  },
  {
    username: 'carl',
    email: 'carl@telecom.edu',
    lastLogin: '2025-06-23 09:40',
    majorCategory: '工科',
    budgetCategory: '低预算',
    regionCategory: '东南亚',
    degreeCategory: '本科',
    languagePass: '已通过',
    currentMajor: '通信工程',
    desiredMajors: ['5G通信技术', '物联网'],
    currentEducation: '专科',
    targetDegree: '本科',
    languagePreferences: ['英语'],
    maxBudget: 300000,
    minBudget: 150000,
    maxStudyLength: 36,
    minStudyLength: 24,
  },
  {
    username: 'daisy',
    email: 'daisy@waterres.org',
    lastLogin: '2025-06-01 14:50',
    majorCategory: '工科',
    budgetCategory: '中预算',
    regionCategory: '北美',
    degreeCategory: '硕士',
    languagePass: '已通过',
    currentMajor: '水利工程',
    desiredMajors: ['水资源管理', '水环境治理'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语'],
    maxBudget: 650000,
    minBudget: 350000,
    maxStudyLength: 24,
    minStudyLength: 18,
  },
  {
    username: 'eric',
    email: 'eric@mining.net',
    lastLogin: '2025-06-09 11:35',
    majorCategory: '工科',
    budgetCategory: '高预算',
    regionCategory: '英澳',
    degreeCategory: '博士',
    languagePass: '未通过',
    currentMajor: '采矿工程',
    desiredMajors: ['矿产资源工程', '安全工程'],
    currentEducation: '硕士',
    targetDegree: '博士',
    languagePreferences: ['英语'],
    maxBudget: 800000,
    minBudget: 500000,
    maxStudyLength: 48,
    minStudyLength: 36,
  },
  {
    username: 'frank',
    email: 'frank@mechanic.edu',
    lastLogin: '2025-06-27 08:25',
    majorCategory: '工科',
    budgetCategory: '低预算',
    regionCategory: '俄罗斯',
    degreeCategory: '硕士',
    languagePass: '未通过',
    currentMajor: '机械制造',
    desiredMajors: ['数控技术', '先进制造'],
    currentEducation: '本科',
    targetDegree: '硕士',
    languagePreferences: ['英语', '俄语'],
    maxBudget: 400000,
    minBudget: 200000,
    maxStudyLength: 24,
    minStudyLength: 18,
  },
])

// 计算过滤后结果
const filteredUsers = computed(() => {
  return allUsers.value.filter((user) => {
    if (selectedMajorCategory.value && user.majorCategory !== selectedMajorCategory.value) {
      return false
    }
    if (selectedBudgetCategory.value && user.budgetCategory !== selectedBudgetCategory.value) {
      return false
    }
    if (selectedRegionCategory.value && user.regionCategory !== selectedRegionCategory.value) {
      return false
    }
    if (selectedDegreeCategory.value && user.degreeCategory !== selectedDegreeCategory.value) {
      return false
    }
    if (selectedLanguagePass.value && user.languagePass !== selectedLanguagePass.value) {
      return false
    }
    return true
  })
})

// 弹框显示与当前查看的用户
const detailDialogVisible = ref(false)
const detailUser = ref<UserProfile | null>(null)

// 点击列表项，展示详情
function showUserDetail(user: UserProfile) {
  detailUser.value = user
  detailDialogVisible.value = true
}

// 过滤操作
function filterUsers() {
  // 此处仅依赖计算属性filteredUsers即可
  emitter.emit('show-toast', {
    severity: 'info',
    summary: '筛选完成',
    detail: '已根据条件筛选用户列表',
    life: 3000,
  })
}

// 重置操作
function resetFilters() {
  selectedMajorCategory.value = null
  selectedBudgetCategory.value = null
  selectedRegionCategory.value = null
  selectedDegreeCategory.value = null
  selectedLanguagePass.value = null
}

const rows = ref(3)
const first = ref(0)

// 分页后当前展示的用户
const paginatedUsers = computed(() => {
  return filteredUsers.value.slice(first.value, first.value + rows.value)
})

// 分页操作
function onPageChange(event: { first: number; rows: number }) {
  first.value = event.first
  rows.value = event.rows
}
</script>

<style scoped>
aside {
  transition: all 0.3s ease;
}

aside nav button:hover i {
  transform: translateX(2px);
  transition: transform 0.3s ease;
}
</style>
