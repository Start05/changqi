<template>
  <Dialog :visible="visible" modal header="找回密码" :style="{ width: 'min(28rem, 92vw)' }"
    @update:visible="$emit('update:visible', $event)">
    <form class="grid gap-4" :aria-busy="sending || saving" @submit.prevent="resetPassword">
      <div class="grid gap-1">
        <label for="recover-email">注册邮箱</label>
        <InputText id="recover-email" v-model.trim="email" type="email" autocomplete="email" required />
      </div>
      <div class="grid gap-1">
        <label for="recover-captcha">图形验证码</label>
        <div class="flex gap-2">
          <InputText id="recover-captcha" v-model.trim="imageCode" class="min-w-0 flex-1"
            inputmode="numeric" maxlength="6" />
          <button type="button" class="rounded border border-slate-200 px-1" aria-label="刷新图形验证码"
            :disabled="loadingCaptcha" @click="refreshCaptcha">
            <img v-if="image" :src="image" width="132" height="50" alt="图形验证码" />
            <span v-else>加载验证码</span>
          </button>
        </div>
      </div>
      <div class="grid gap-1">
        <label for="recover-code">邮箱验证码</label>
        <div class="flex gap-2">
          <InputText id="recover-code" v-model.trim="emailCode" class="min-w-0 flex-1"
            inputmode="numeric" maxlength="6" autocomplete="one-time-code" required />
          <Button type="button" label="发送验证码" :loading="sending"
            :disabled="!validEmail || imageCode.length !== 6 || !imageId" @click="sendCode" />
        </div>
      </div>
      <div class="grid gap-1">
        <label for="recover-password">新密码</label>
        <InputText id="recover-password" v-model="password" type="password" autocomplete="new-password"
          minlength="8" maxlength="128" required />
      </div>
      <div class="grid gap-1">
        <label for="recover-confirm">确认新密码</label>
        <InputText id="recover-confirm" v-model="confirmation" type="password" autocomplete="new-password"
          minlength="8" maxlength="128" required />
      </div>
      <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
      <p v-if="sent" role="status" class="text-sm text-slate-600">若该邮箱绑定了账号，请查收验证码。</p>
      <p v-if="devCode" role="status" class="text-sm text-amber-700">开发模式验证码：{{ devCode }}（已自动填入）</p>
      <Button type="submit" label="重置密码" :loading="saving" />
    </form>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { apiMessage, getData, postData } from '@/api/apiFactory'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits<{ 'update:visible': [value: boolean]; completed: [] }>()
const email = ref('')
const password = ref('')
const confirmation = ref('')
const image = ref('')
const imageCode = ref('')
const imageId = ref('')
const emailCode = ref('')
const error = ref('')
const sending = ref(false)
const saving = ref(false)
const loadingCaptcha = ref(false)
const sent = ref(false)
const devCode = ref('')
const validEmail = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value))

async function refreshCaptcha() {
  loadingCaptcha.value = true
  imageCode.value = ''
  imageId.value = ''
  try {
    const captcha = await getData<{ id: string; imageBase64: string }>('/auth/image-captcha/')
    imageId.value = captcha.id
    image.value = `data:image/png;base64,${captcha.imageBase64}`
  } catch (cause) {
    error.value = apiMessage(cause, '验证码加载失败，请刷新。')
  } finally {
    loadingCaptcha.value = false
  }
}

async function sendCode() {
  sending.value = true
  error.value = ''
  try {
    const result = await postData<{ devCode?: string } | boolean>('/auth/reset-code/', {
      emailAddress: email.value,
      imageCaptchaId: imageId.value,
      imageCaptchaCode: imageCode.value,
    })
    sent.value = true
    if (result && typeof result === 'object' && result.devCode) {
      devCode.value = result.devCode
      emailCode.value = result.devCode
    }
  } catch (cause) {
    error.value = apiMessage(cause)
    // 发送失败时后端已消费或校验未通过，换一张验证码方便用户重试；
    // 发送成功时保持当前图片不变，避免用户看到验证码被“重置”。
    await refreshCaptcha()
  } finally {
    sending.value = false
  }
}

async function resetPassword() {
  error.value = ''
  if (!validEmail.value || !/^\d{6}$/.test(emailCode.value)) {
    error.value = '请输入有效邮箱和 6 位邮箱验证码。'
    return
  }
  if (password.value.length < 8 || password.value !== confirmation.value) {
    error.value = '密码至少 8 位，两次输入须一致。'
    return
  }
  saving.value = true
  try {
    await postData('/auth/reset-password/', {
      emailAddress: email.value,
      emailCaptchaCode: emailCode.value,
      password: password.value,
    })
    emit('update:visible', false)
    emit('completed')
  } catch (cause) {
    error.value = apiMessage(cause)
  } finally {
    saving.value = false
  }
}

watch(() => props.visible, (visible) => {
  if (!visible) return
  email.value = ''
  emailCode.value = ''
  password.value = ''
  confirmation.value = ''
  image.value = ''
  error.value = ''
  sent.value = false
  devCode.value = ''
  void refreshCaptcha()
})
</script>
