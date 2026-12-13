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
            </nav>
          </div>
        </aside>

        <!-- 主要内容 -->
        <main class="w-full">
          <!-- 机构入驻卡片 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="text-center mb-8">
              <h1 class="text-3xl font-bold mb-3">留学机构入驻申请</h1>
              <p class="text-gray-600 max-w-3xl mx-auto">
                请填写以下信息完成留学机构入驻申请，我们将在3-5个工作日内审核您的申请，并通过邮件通知您审核结果。
              </p>
            </div>

            <!-- 申请表单 -->
            <form :key="formKey" :aria-busy="submitting" @submit.prevent="submitApplication" class="max-w-3xl mx-auto">
              <div class="space-y-6">
                <!-- 基本信息区块 -->
                <div
                  class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                >
                  <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                      <i class="pi pi-building text-blue-500"></i>
                      机构基本信息
                    </h3>
                  </div>

                  <div class="space-y-4">
                    <!-- 机构名称 -->
                    <div class="grid grid-cols-1">
                      <FloatLabel>
                        <InputText
                          id="agencyName"
                          v-model="formData.agencyName"
                          class="w-full"
                          required
                        />
                        <label for="agencyName">机构名称 <span class="text-red-500">*</span></label>
                      </FloatLabel>
                    </div>

                    <!-- 统一社会信用代码 -->
                    <div class="grid grid-cols-1">
                      <FloatLabel>
                        <InputText
                          id="socialCreditCode"
                          v-model="formData.socialCreditCode"
                          class="w-full"
                          required
                        />
                        <label for="socialCreditCode"
                          >统一社会信用代码 <span class="text-red-500">*</span></label
                        >
                      </FloatLabel>
                      <small class="text-gray-500 mt-1">请输入18位统一社会信用代码</small>
                    </div>

                    <!-- 机构地址 -->
                    <div class="grid grid-cols-1">
                      <FloatLabel>
                        <InputText
                          id="address"
                          v-model="formData.address"
                          class="w-full"
                          required
                        />
                        <label for="address"
                          >实际机构地址 <span class="text-red-500">*</span></label
                        >
                      </FloatLabel>
                    </div>

                    <!-- 联系信息 -->
                    <div class="grid grid-cols-2 gap-4">
                      <FloatLabel>
                        <InputText
                          id="contactPerson"
                          v-model="formData.contactPerson"
                          class="w-full"
                          required
                        />
                        <label for="contactPerson"
                          >联系人 <span class="text-red-500">*</span></label
                        >
                      </FloatLabel>
                      <FloatLabel>
                        <InputText
                          id="contactPhone"
                          v-model="formData.contactPhone"
                          class="w-full"
                          required
                        />
                        <label for="contactPhone"
                          >联系电话 <span class="text-red-500">*</span></label
                        >
                      </FloatLabel>
                    </div>

                    <FloatLabel>
                      <InputText id="email" type="email" v-model="formData.email" class="w-full" required />
                      <label for="email">电子邮箱 <span class="text-red-500">*</span></label>
                    </FloatLabel>
                  </div>
                </div>

                <!-- 资质文件区块 -->
                <div
                  class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                >
                  <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                      <i class="pi pi-file text-green-500"></i>
                      资质文件上传
                    </h3>
                  </div>

                  <div class="space-y-5">
                    <!-- 营业执照 -->
                    <div class="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <h4 class="text-sm font-medium text-gray-700 mb-2">
                        营业执照扫描件 <span class="text-red-500">*</span>
                      </h4>
                      <input type="file" accept="image/jpeg,image/png,application/pdf" required
                        aria-label="营业执照" @change="chooseDocument($event, 'businessLicense')" />
                      <p class="mt-1 text-sm text-gray-600">支持 JPG、PNG、PDF，每份不超过 10 MB。</p>
                    </div>

                    <!-- 法人身份证 -->
                    <div class="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <h4 class="text-sm font-medium text-gray-700 mb-2">
                        法人身份证明正反面扫描件 <span class="text-red-500">*</span>
                      </h4>
                      <input type="file" accept="image/jpeg,image/png,application/pdf" required
                        aria-label="法人身份证明" @change="chooseDocument($event, 'idCard')" />
                      <p class="mt-1 text-sm text-gray-600">支持 JPG、PNG、PDF，每份不超过 10 MB。</p>
                    </div>

                    <!-- 教育部门备案证明 -->
                    <div class="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <h4 class="text-sm font-medium text-gray-700 mb-2">
                        教育部门备案证明 <span class="text-red-500">*</span>
                      </h4>
                      <input type="file" accept="image/jpeg,image/png,application/pdf" required
                        aria-label="教育备案证明" @change="chooseDocument($event, 'educationCert')" />
                      <p class="mt-1 text-sm text-gray-600">支持 JPG、PNG、PDF，每份不超过 10 MB。</p>
                    </div>
                  </div>
                </div>

                <!-- 服务信息区块 -->
                <div
                  class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                >
                  <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                      <i class="pi pi-globe text-purple-500"></i>
                      服务信息
                    </h3>
                  </div>

                  <div class="space-y-4">
                    <!-- 服务国家 -->
                    <div class="grid grid-cols-1">
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        提供服务的国家/地区 <span class="text-red-500">*</span>
                      </label>
                      <MultiSelect
                        v-model="formData.serviceCountries"
                        :options="countryOptions"
                        optionLabel="name"
                        placeholder="选择服务国家/地区"
                        class="w-full"
                        display="chip"
                      />
                    </div>

                    <!-- 服务项目 -->
                    <div class="grid grid-cols-1">
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        提供的服务项目 <span class="text-red-500">*</span>
                      </label>
                      <MultiSelect
                        v-model="formData.serviceItems"
                        :options="serviceOptions"
                        optionLabel="name"
                        placeholder="选择服务项目"
                        class="w-full"
                        display="chip"
                      />
                    </div>

                    <!-- 机构简介 -->
                    <div class="grid grid-cols-1">
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        机构简介 <span class="text-red-500">*</span>
                      </label>
                      <Textarea
                        v-model="formData.description"
                        rows="5"
                        class="w-full"
                        placeholder="请简要介绍您的机构背景、优势及特色服务等信息"
                      />
                    </div>
                  </div>
                </div>

                <!-- 协议与条款 -->
                <div class="bg-gray-50 p-4 rounded-lg">
                  <div class="flex items-start">
                    <div class="flex items-center h-5">
                      <Checkbox v-model="formData.agreement" :binary="true" inputId="agreement" />
                    </div>
                    <div class="ml-3 text-sm">
                      <label for="agreement" class="text-gray-700">
                        我已阅读并同意
                        <a href="#" class="text-primary hover:underline">《留学机构入驻协议》</a>
                        和
                        <a href="#" class="text-primary hover:underline">《平台服务条款》</a>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- 提交按钮 -->
                <div class="flex justify-center">
                  <Button
                    label="提交申请"
                    icon="pi pi-send"
                    class="w-64 shadow-md rounded-xl hover:shadow-lg transition-all duration-300"
                    severity="primary"
                    :disabled="!formData.agreement"
                    :loading="submitting"
                  />
                </div>
              </div>
            <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
              </form>
          </div>

          <!-- 申请流程说明 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-xl font-bold flex items-center gap-2">
                <i class="pi pi-info-circle text-blue-500"></i>
                入驻流程说明
              </h2>
            </div>

            <div class="flex justify-between items-start relative">
              <!-- 连接线 -->
              <div class="absolute top-10 left-[10%] right-[10%] h-1 bg-gray-200 z-0"></div>

              <!-- 步骤1 -->
              <div class="w-1/5 flex flex-col items-center relative z-10">
                <div
                  class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4"
                >
                  <i class="pi pi-file-edit text-blue-600 text-xl"></i>
                </div>
                <div class="text-center">
                  <h3 class="font-medium text-gray-900">提交申请</h3>
                  <p class="text-sm text-gray-600 mt-1">填写信息提交审核</p>
                </div>
              </div>

              <!-- 步骤2 -->
              <div class="w-1/5 flex flex-col items-center relative z-10">
                <div
                  class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4"
                >
                  <i class="pi pi-check-square text-blue-600 text-xl"></i>
                </div>
                <div class="text-center">
                  <h3 class="font-medium text-gray-900">资质审核</h3>
                  <p class="text-sm text-gray-600 mt-1">3-5个工作日</p>
                </div>
              </div>

              <!-- 步骤4 -->
              <div class="w-1/5 flex flex-col items-center relative z-10">
                <div
                  class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4"
                >
                  <i class="pi pi-cog text-blue-600 text-xl"></i>
                </div>
                <div class="text-center">
                  <h3 class="font-medium text-gray-900">开通账号</h3>
                  <p class="text-sm text-gray-600 mt-1">配置机构信息</p>
                </div>
              </div>

              <!-- 步骤5 -->
              <div class="w-1/5 flex flex-col items-center relative z-10">
                <div
                  class="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-4"
                >
                  <i class="pi pi-check-circle text-green-600 text-xl"></i>
                </div>
                <div class="text-center">
                  <h3 class="font-medium text-gray-900">入驻成功</h3>
                  <p class="text-sm text-gray-600 mt-1">开始为学生服务</p>
                </div>
              </div>
            </div>
          </div>
          <section class="my-6 rounded-xl bg-white p-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-xl font-bold">我的入驻申请</h2>
              <Button label="刷新状态" outlined @click="loadApplications" />
            </div>
            <p v-if="historyError" role="alert" class="mt-2 text-red-700">{{ historyError }}</p>
            <p v-else-if="applications.length === 0" class="mt-2 text-slate-600">暂无入驻申请。</p>
            <ul v-else class="mt-2 divide-y divide-slate-200">
              <li v-for="application in applications" :key="application.id" class="flex justify-between gap-2 py-3">
                <span>{{ application.name }} · #{{ application.id }}</span>
                <strong>{{ applicationStatus[application.status] }}</strong>
              </li>
            </ul>
          </section>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { apiMessage, getData, postData } from '@/api/apiFactory'
import emitter from '@/utilities/emitter'

// 表单数据
const emptyForm = () => ({
  agencyName: '',
  socialCreditCode: '',
  address: '',
  contactPerson: '',
  contactPhone: '',
  email: '',
  businessLicense: null as File | null,
  idCard: null as File | null,
  educationCert: null as File | null,
  serviceCountries: [] as { name: string }[],
  serviceItems: [] as { name: string }[],
  description: '',
  agreement: false,
})

const formData = ref(emptyForm())
const formKey = ref(0)
const submitting = ref(false)
const error = ref('')
const historyError = ref('')
type Application = { id: number; name: string; status: 'pending' | 'approved' | 'rejected'; created_at: string }
const applications = ref<Application[]>([])
const applicationStatus = { pending: '待审核', approved: '已通过', rejected: '未通过' }

async function loadApplications() {
  historyError.value = ''
  try {
    applications.value = await getData<Application[]>('/agencies/applications/')
  } catch (cause) {
    historyError.value = apiMessage(cause, '申请记录暂时无法加载。')
  }
}

onMounted(loadApplications)

function chooseDocument(event: Event, field: 'businessLicense' | 'idCard' | 'educationCert') {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  input.setCustomValidity(file && file.size > 10_000_000 ? '每份材料不能超过 10 MB。' : '')
  formData.value[field] = file
}

// 国家选项
const countryOptions = [
  { name: '美国' },
  { name: '英国' },
  { name: '澳大利亚' },
  { name: '加拿大' },
  { name: '日本' },
  { name: '新加坡' },
  { name: '韩国' },
  { name: '德国' },
  { name: '法国' },
  { name: '意大利' },
  { name: '西班牙' },
  { name: '荷兰' },
  { name: '瑞士' },
  { name: '瑞典' },
  { name: '新西兰' },
  { name: '爱尔兰' },
]

// 服务项目选项
const serviceOptions = [
  { name: '留学申请规划' },
  { name: '语言培训' },
  { name: '背景提升' },
  { name: '文书写作' },
  { name: '签证办理' },
  { name: '住宿安排' },
  { name: '行前指导' },
  { name: '境外服务' },
  { name: '实习就业' },
  { name: '移民服务' },
]

async function submitApplication() {
  if (submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    const body = new FormData()
    const { serviceCountries, serviceItems, ...fields } = formData.value
    for (const [key, value] of Object.entries(fields)) {
      if (value instanceof File) body.append(key, value)
      else if (value !== null) body.append(key, String(value))
    }
    serviceCountries.forEach((item, index) => body.append('serviceCountries[' + index + ']', item.name))
    serviceItems.forEach((item, index) => body.append('serviceItems[' + index + ']', item.name))
    const result = await postData<{ id: number }>('/agencies/applications/', body)
    emitter.emit('show-toast', { severity: 'success', summary: '申请已提交', detail: '申请编号 ' + result.id, life: 4500 })
    formData.value = emptyForm()
    formKey.value += 1
    await loadApplications()
  } catch (cause) {
    error.value = apiMessage(cause, '提交申请失败，请检查材料后重试。')
  } finally {
    submitting.value = false
  }
}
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

:deep(.p-inputtext) {
  border-radius: 0.375rem;
}

:deep(.p-float-label input:focus) {
  border-color: var(--primary-color);
}

:deep(.p-multiselect) {
  border-radius: 0.375rem;
}

:deep(.p-checkbox) {
  width: 1.25rem;
  height: 1.25rem;
}

:deep(.p-checkbox .p-checkbox-box.p-highlight) {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}

:deep(.p-fileupload-advanced) {
  border: 1px dashed #cbd5e1;
  border-radius: 0.5rem;
  padding: 1rem;
  background-color: #f8fafc;
  transition: all 0.3s;
}

:deep(.p-fileupload-advanced:hover) {
  border-color: var(--primary-color);
}

:deep(.p-fileupload .p-button) {
  border-radius: 0.5rem;
}

:deep(.p-fileupload-row) {
  margin-bottom: 0.5rem;
}
</style>
