<template>
  <div
    class="flex flex-col min-h-screen bg-[#F9FAFB] overflow-hidden supports-[overflow:clip]:overflow-clip"
  >
    <!-- 整体布局 -->
    <div class="w-full flex justify-center">
      <div class="w-[80%] mx-auto flex gap-8 py-8">
        <!-- 左侧导航栏 -->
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
          <!-- 标题和说明 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="text-center mb-4">
              <h1 class="text-3xl font-bold mb-3">定向推广邮件</h1>
              <p class="text-gray-600 max-w-3xl mx-auto">
                根据用户画像筛选目标受众，发送个性化推广邮件。支持变量替换功能，提高邮件转化率。
              </p>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start">
              <i class="pi pi-info-circle text-blue-500 mt-0.5 mr-2"></i>
              <p class="text-sm text-blue-700">
                今日剩余批量发送次数：<span class="font-bold">2</span> 次
                <span class="text-gray-500 ml-1">(每天最多3次批量发送)</span>
              </p>
            </div>
          </div>

          <!-- 用户筛选条件 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <h2 class="text-xl font-bold mb-4 flex items-center gap-2">
              <i class="pi pi-filter text-green-500"></i>
              用户画像筛选
            </h2>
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
            <div class="mt-4 flex items-center justify-between">
              <div>
                <Button
                  label="搜索"
                  icon="pi pi-search"
                  class="p-button-outlined"
                  @click="filterUsers"
                />
                <Button label="重置" icon="pi pi-times" class="ml-2" @click="resetFilters" />
              </div>
              <div class="text-blue-600 font-medium">
                <i class="pi pi-users mr-1"></i>
                匹配用户数：{{ filteredUsers.length }}
              </div>
            </div>
          </div>

          <!-- 邮件内容编辑 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <h2 class="text-xl font-bold mb-4 flex items-center gap-2">
              <i class="pi pi-envelope text-blue-500"></i>
              邮件内容编辑
            </h2>

            <!-- 邮件主题 -->
            <div class="mb-5">
              <label for="subject" class="block text-sm font-medium text-gray-700 mb-1">
                邮件主题 <span class="text-red-500">*</span>
              </label>
              <InputText
                id="subject"
                v-model="emailSubject"
                class="w-full"
                placeholder="请输入引人注目的邮件主题"
              />
            </div>

            <!-- 可用变量提示 -->
            <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-5">
              <h3 class="text-sm font-medium text-gray-700 mb-2">可用变量：</h3>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="variable in availableVariables"
                  :key="variable.code"
                  @click="insertVariable(variable.code)"
                  class="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded-md border border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors"
                >
                  {{ variable.label }}
                </span>
              </div>
              <p class="text-xs text-gray-500 mt-2">点击变量可直接插入到编辑器中</p>
            </div>

            <!-- Markdown编辑器 -->
            <div class="mb-5">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                邮件内容 <span class="text-red-500">*</span>
              </label>
              <div class="border border-gray-300 rounded-lg overflow-hidden">
                <div id="vditor-container" class="w-full" style="height: 400px"></div>
              </div>
            </div>
          </div>

          <!-- 预览和发送 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-xl font-bold flex items-center gap-2">
                <i class="pi pi-eye text-purple-500"></i>
                预览和发送
              </h2>
              <Button
                label="查看预览"
                icon="pi pi-eye"
                class="p-button-outlined"
                @click="previewEmail"
              />
            </div>

            <div class="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6" v-if="showPreview">
              <h3 class="font-bold text-gray-800">{{ processedSubject }}</h3>
              <div class="border-t border-gray-300 my-4"></div>
              <div class="markdown-preview" v-html="processedContent"></div>
            </div>

            <!-- 发送选项 -->
            <div class="flex items-center mb-4">
              <div class="flex items-center mr-6">
                <Checkbox v-model="sendTestEmail" :binary="true" inputId="test-email" />
                <label for="test-email" class="ml-2 text-sm text-gray-700">先发送测试邮件</label>
              </div>

              <div v-if="sendTestEmail" class="flex-1">
                <InputText
                  v-model="testEmailAddress"
                  placeholder="输入测试邮件地址"
                  class="w-full"
                />
              </div>
            </div>

            <!-- 发送按钮 -->
            <div class="flex justify-center">
              <Button
                :label="sendTestEmail ? '发送测试邮件' : '批量发送邮件'"
                :icon="sendTestEmail ? 'pi pi-paper-plane' : 'pi pi-send'"
                severity="primary"
                class="w-64 shadow-md rounded-xl hover:shadow-lg transition-all duration-300"
                :loading="sending"
                @click="sendEmail"
              />
            </div>

            <!-- 发送提示 -->
            <div class="text-center mt-4 text-sm text-gray-500" v-if="!sendTestEmail">
              此操作将向 {{ filteredUsers.length }} 位用户发送邮件，请确认内容无误
            </div>
          </div>
        </main>
      </div>
    </div>

    <!-- 确认对话框 -->
    <Dialog
      v-model:visible="confirmDialogVisible"
      header="确认发送"
      :modal="true"
      :closable="false"
      :style="{ width: '450px' }"
      class="p-fluid"
    >
      <div class="flex flex-col items-center text-center p-4">
        <i class="pi pi-exclamation-triangle text-5xl text-yellow-500 mb-4"></i>
        <h3 class="text-xl font-bold mb-2">确认批量发送邮件</h3>
        <p class="text-gray-600 mb-4">
          您将向
          <span class="font-bold">{{ filteredUsers.length }}</span> 位用户发送推广邮件，此操作将消耗
          1 次批量发送机会。
        </p>
      </div>
      <template #footer>
        <div class="flex justify-center gap-3">
          <Button
            label="取消"
            icon="pi pi-times"
            class="p-button-outlined"
            @click="confirmDialogVisible = false"
          />
          <Button label="确认发送" icon="pi pi-send" severity="warning" @click="confirmSendEmail" />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Checkbox from 'primevue/checkbox'
import Vditor from 'vditor'
import 'vditor/dist/index.css'
import emitter from '@/utilities/emitter'

// 用户画像筛选选项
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

// 筛选条件
const selectedMajorCategory = ref<string | null>(null)
const selectedBudgetCategory = ref<string | null>(null)
const selectedRegionCategory = ref<string | null>(null)
const selectedDegreeCategory = ref<string | null>(null)
const selectedLanguagePass = ref<string | null>(null)

// 模拟用户数据
const allUsers = ref([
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

// 计算过滤后用户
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

// 邮件相关变量
const emailSubject = ref('【特惠活动】为您定制的留学申请计划')
const emailContent = ref(`亲爱的 {{username}}，

感谢您对留学规划的关注！

我们注意到您对**{{regionCategory}}**地区的**{{currentMajor}}**专业升**{{degreeCategory}}**有意向。我们在这些地区有丰富的申请经验，并且为预算在{{minBudget}}-{{maxBudget}}元区间的学生提供了多种选择。

## 为什么选择我们？

- 专业的申请指导
- 个性化的文书服务
- 优质的院校推荐
- 全程的申请跟踪

如果您有任何问题，请随时联系我们！

此致
敬礼

---
ABC留学服务机构
电话: 123-456-7890
邮箱: contact@abc-agency.com
`)

// 可用变量列表
const availableVariables = [
  { label: '用户名', code: '{{username}}' },
  { label: '当前专业', code: '{{currentMajor}}' },
  { label: '目标学位', code: '{{degreeCategory}}' },
  { label: '意向地区', code: '{{regionCategory}}' },
  { label: '最低预算', code: '{{minBudget}}' },
  { label: '最高预算', code: '{{maxBudget}}' },
  { label: '专业分类', code: '{{majorCategory}}' },
]

// Vditor编辑器实例
let vditor: any = null

// 预览相关
const showPreview = ref(false)
const processedSubject = ref('')
const processedContent = ref('')

// 发送相关
const sending = ref(false)
const sendTestEmail = ref(false)
const testEmailAddress = ref('')
const confirmDialogVisible = ref(false)

// 筛选用户
function filterUsers() {
  emitter.emit('show-toast', {
    severity: 'info',
    summary: '筛选完成',
    detail: `已找到 ${filteredUsers.value.length} 位匹配的用户`,
    life: 3000,
  })
}

// 重置筛选
function resetFilters() {
  selectedMajorCategory.value = null
  selectedBudgetCategory.value = null
  selectedRegionCategory.value = null
  selectedDegreeCategory.value = null
  selectedLanguagePass.value = null
}

// 插入变量到编辑器
function insertVariable(variable: string) {
  if (vditor) {
    vditor.insertValue(variable)
  }
}

// 处理变量替换
function processTemplate(template: string, data: any): string {
  return template.replace(/{{([^{}]+)}}/g, (match, key) => {
    const value = data[key.trim()]
    return value !== undefined ? value : match
  })
}

// 预览邮件
async function previewEmail() {
  const sampleUser = filteredUsers.value[0] || {}

  // 获取编辑器内容
  const content = vditor ? vditor.getValue() : emailContent.value

  // 处理变量替换
  processedSubject.value = processTemplate(emailSubject.value, sampleUser)
  processedContent.value = processTemplate(content, sampleUser)

  // 将Markdown转为HTML (这里假设已经使用Vditor自带的转换)
  processedContent.value = await Vditor.md2html(processedContent.value)

  showPreview.value = true
}

// 发送邮件
function sendEmail() {
  if (!emailSubject.value.trim()) {
    emitter.emit('show-toast', {
      severity: 'error',
      summary: '错误',
      detail: '请输入邮件主题',
      life: 3000,
    })
    return
  }

  if (vditor && !vditor.getValue().trim()) {
    emitter.emit('show-toast', {
      severity: 'error',
      summary: '错误',
      detail: '请输入邮件内容',
      life: 3000,
    })
    return
  }

  if (sendTestEmail.value) {
    // 发送测试邮件
    if (!testEmailAddress.value.trim()) {
      emitter.emit('show-toast', {
        severity: 'error',
        summary: '错误',
        detail: '请输入测试邮件地址',
        life: 3000,
      })
      return
    }

    sending.value = true

    // 模拟发送测试邮件
    setTimeout(() => {
      sending.value = false
      emitter.emit('show-toast', {
        severity: 'success',
        summary: '发送成功',
        detail: `测试邮件已成功发送到 ${testEmailAddress.value}`,
        life: 3000,
      })
    }, 1500)
  } else {
    // 批量发送
    confirmDialogVisible.value = true
  }
}

// 确认批量发送
function confirmSendEmail() {
  confirmDialogVisible.value = false
  sending.value = true

  // 模拟批量发送
  setTimeout(() => {
    sending.value = false
    emitter.emit('show-toast', {
      severity: 'success',
      summary: '发送成功',
      detail: `已成功向 ${filteredUsers.value.length} 位用户发送邮件`,
      life: 3000,
    })
  }, 2000)
}

// 初始化Vditor编辑器
onMounted(() => {
  nextTick(() => {
    vditor = new Vditor('vditor-container', {
      height: 400,
      mode: 'ir',
      toolbar: [
        'headings',
        'bold',
        'italic',
        'strike',
        'link',
        'list',
        'ordered-list',
        'check',
        'line',
        'quote',
        'code',
        'inline-code',
        'upload',
        'table',
        'undo',
        'redo',
        'fullscreen',
        'preview',
      ],
      placeholder: '请输入邮件内容，支持Markdown格式...',
      preview: {
        delay: 500,
      },
      upload: {
        // 这里可以添加上传图片的配置
        accept: 'image/*',
      },
      cache: {
        enable: false,
      },
      after: () => {
        vditor.setValue(emailContent.value)
      },
    })
  })
})

// 在组件销毁时销毁编辑器
onBeforeUnmount(() => {
  if (vditor) {
    vditor.destroy()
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

/* 修复Vditor与PrimeVue的样式冲突 */
:deep(.vditor-reset) {
  font-family: inherit;
}

:deep(.markdown-preview) {
  line-height: 1.6;
}

:deep(.markdown-preview h1) {
  font-size: 1.75rem;
  font-weight: bold;
  margin: 1rem 0;
}

:deep(.markdown-preview h2) {
  font-size: 1.5rem;
  font-weight: bold;
  margin: 1rem 0;
}

:deep(.markdown-preview h3) {
  font-size: 1.25rem;
  font-weight: bold;
  margin: 0.75rem 0;
}

:deep(.markdown-preview p) {
  margin: 0.75rem 0;
}

:deep(.markdown-preview ul),
:deep(.markdown-preview ol) {
  margin: 0.75rem 0;
  padding-left: 1.5rem;
}

:deep(.markdown-preview hr) {
  margin: 1rem 0;
  border-top: 1px solid #e5e7eb;
}
</style>
