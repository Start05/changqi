<template>
  <section class="mb-8 rounded-xl border border-slate-200 p-4 sm:p-5" aria-labelledby="admin-records">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 id="admin-records" class="text-lg font-semibold">业务数据概览</h2>
      <Button label="刷新" icon="pi pi-refresh" outlined :loading="loading" @click="refresh" />
    </div>
    <p v-if="error" role="alert" class="mb-3 text-sm text-red-700">{{ error }}</p>
    <dl v-if="summary" class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <div v-for="(label, key) in labels" :key="key" class="rounded-lg bg-slate-50 p-3">
        <dt class="text-sm text-slate-600">{{ label }}</dt>
        <dd class="text-xl font-semibold text-slate-900">{{ summary[key] }}</dd>
      </div>
    </dl>
    <DataTable :value="accounts" dataKey="id" :loading="loading" aria-label="注册用户列表">
      <template #empty>暂无用户数据</template>
      <Column field="username" header="用户名" />
      <Column field="nickName" header="昵称" />
      <Column field="email" header="邮箱" />
      <Column header="角色">
        <template #body="{ data }">{{ data.isAdmin ? '管理员' : '普通用户' }}</template>
      </Column>
      <Column header="状态">
        <template #body="{ data }">{{ data.isActive ? '启用' : '停用' }}</template>
      </Column>
    </DataTable>
    <Paginator :first="first" :rows="pageSize" :totalRecords="count" :rowsPerPageOptions="[10, 20, 50]"
      @page="changePage" />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { PageState } from 'primevue/paginator'
import { apiMessage, getData, type Page } from '@/api/apiFactory'
import type { UserAccount } from '@/stores/userStore'

const labels = {
  users: '注册用户', activeUsers: '启用账号', semesters: '学期',
  courses: '课程', preferredSchools: '心仪院校', plans: '留学规划',
}
type Summary = Record<keyof typeof labels, number>
const summary = ref<Summary>()
const accounts = ref<UserAccount[]>([])
const count = ref(0)
const first = ref(0)
const pageSize = ref(10)
const loading = ref(false)
const error = ref('')
let version = 0

async function refresh() {
  const request = ++version
  loading.value = true
  error.value = ''
  try {
    const [stats, users] = await Promise.all([
      getData<Summary>('/admin/summary/'),
      getData<Page<UserAccount>>('/admin/users/', {
        page: Math.floor(first.value / pageSize.value) + 1,
        page_size: pageSize.value,
      }),
    ])
    if (request !== version) return
    summary.value = stats
    accounts.value = users.results
    count.value = users.count
  } catch (cause) {
    if (request === version) error.value = apiMessage(cause, '加载后台数据失败。')
  } finally {
    if (request === version) loading.value = false
  }
}

function changePage(event: PageState) {
  first.value = event.first
  pageSize.value = event.rows
  void refresh()
}
onMounted(refresh)
</script>
