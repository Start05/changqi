<template>
  <main class="mx-auto min-h-screen max-w-3xl px-4 py-10">
    <RouterLink to="/" class="inline-flex items-center gap-2 font-medium text-blue-700">
      <i class="pi pi-arrow-left" aria-hidden="true"></i> 返回首页
    </RouterLink>
    <h1 class="my-6 text-3xl font-bold text-slate-900">个人中心</h1>

    <p v-if="loading" role="status" class="mb-4 text-slate-600">正在加载账号信息…</p>
    <p v-if="error" role="alert" class="mb-4 text-red-700">{{ error }}</p>
    <div v-if="account" class="space-y-6">
      <form class="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        :aria-busy="saving" @submit.prevent="saveProfile">
        <h2 class="text-lg font-semibold">账号信息</h2>
        <dl class="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          <div><dt>用户名</dt><dd class="break-all font-medium">{{ account.username }}</dd></div>
          <div><dt>注册邮箱</dt><dd class="break-all font-medium">{{ account.email }}</dd></div>
        </dl>
        <div class="grid gap-1">
          <label for="account-nickname">昵称</label>
          <InputText id="account-nickname" v-model.trim="nickname" maxlength="80" autocomplete="nickname" />
        </div>
        <Button type="submit" label="保存昵称" :loading="saving" />
      </form>

      <form class="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        :aria-busy="changing" @submit.prevent="changePassword">
        <h2 class="text-lg font-semibold">修改密码</h2>
        <div class="grid gap-1">
          <label for="old-password">当前密码</label>
          <InputText id="old-password" v-model="currentPassword" type="password"
            autocomplete="current-password" required />
        </div>
        <div class="grid gap-1">
          <label for="new-password">新密码</label>
          <InputText id="new-password" v-model="password" type="password"
            autocomplete="new-password" minlength="8" maxlength="128" required />
        </div>
        <div class="grid gap-1">
          <label for="repeat-password">确认新密码</label>
          <InputText id="repeat-password" v-model="confirmation" type="password"
            autocomplete="new-password" minlength="8" maxlength="128" required />
        </div>
        <p v-if="passwordError" role="alert" class="text-sm text-red-700">{{ passwordError }}</p>
        <Button type="submit" label="修改密码" :loading="changing" />
      </form>
    </div>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiMessage, getData, patchData, postData } from '@/api/apiFactory'
import { useUserStore, type UserAccount } from '@/stores/userStore'
import emitter from '@/utilities/emitter'

const router = useRouter()
const user = useUserStore()
const account = ref<UserAccount>()
const nickname = ref('')
const currentPassword = ref('')
const password = ref('')
const confirmation = ref('')
const loading = ref(true)
const saving = ref(false)
const changing = ref(false)
const error = ref('')
const passwordError = ref('')

onMounted(async () => {
  try {
    account.value = await getData<UserAccount>('/auth/me/')
    nickname.value = account.value.nickName
  } catch (cause) {
    error.value = apiMessage(cause, '账号信息加载失败。')
  } finally {
    loading.value = false
  }
})

async function saveProfile() {
  saving.value = true
  error.value = ''
  try {
    account.value = await patchData<UserAccount>('/auth/me/', { nickName: nickname.value })
    user.setUser(account.value)
    emitter.emit('show-toast', { severity: 'success', summary: '昵称已保存', life: 3000 })
  } catch (cause) {
    error.value = apiMessage(cause)
  } finally {
    saving.value = false
  }
}

async function changePassword() {
  passwordError.value = ''
  if (password.value.length < 8 || password.value !== confirmation.value) {
    passwordError.value = '密码至少 8 位，两次输入须一致。'
    return
  }
  changing.value = true
  try {
    await postData('/auth/change-password/', { currentPassword: currentPassword.value, password: password.value })
    user.clearUser()
    await router.replace({ name: 'home', query: { login: '1' } })
    emitter.emit('show-toast', { severity: 'success', summary: '密码已修改，请重新登录', life: 4000 })
  } catch (cause) {
    passwordError.value = apiMessage(cause)
  } finally {
    changing.value = false
  }
}
</script>
