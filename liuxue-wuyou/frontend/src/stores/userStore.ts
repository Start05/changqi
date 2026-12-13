import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { clearSession, getData, readSession, writeSession } from '@/api/apiFactory'

export type UserAccount = {
  id: number
  username: string
  email: string
  nickName: string
  isAdmin: boolean
  isActive: boolean
  joinedAt: string
}

type Session = { user: UserAccount; token: string; refresh?: string; remember: boolean }

export const useUserStore = defineStore('user', () => {
  const user = ref<UserAccount | null>(null)
  const token = ref('')
  const refresh = ref('')
  const remember = ref(false)

  try {
    const raw = readSession()
    if (raw) {
      const session = JSON.parse(raw) as Session
      user.value = session.user
      token.value = session.token
      refresh.value = session.refresh ?? ''
      remember.value = session.remember
    }
  } catch {
    clearSession()
  }

  const nickname = computed(() => user.value?.nickName || user.value?.username || '')
  const username = computed(() => user.value?.username || '')
  const isLoggedIn = computed(() => Boolean(token.value))
  const isAdmin = computed(() => Boolean(user.value?.isAdmin))

  function setUser(
    account: UserAccount,
    nextToken = token.value,
    keep = remember.value,
    nextRefresh = refresh.value,
  ) {
    user.value = account
    token.value = nextToken
    refresh.value = nextRefresh
    remember.value = keep
    writeSession(
      JSON.stringify({ user: account, token: nextToken, refresh: nextRefresh, remember: keep }),
      keep,
    )
  }

  function clearUser() {
    token.value = ''
    refresh.value = ''
    user.value = null
    remember.value = false
    clearSession()
  }

  async function verifySession() {
    if (!token.value) return false
    const requestedToken = token.value
    try {
      const account = await getData<UserAccount>('/auth/me/')
      if (token.value === requestedToken) setUser(account, requestedToken)
    } catch (error) {
      if (token.value === requestedToken && error && typeof error === 'object' && 'response' in error) {
        const response = error.response as { status?: number } | undefined
        if (response?.status === 401) clearUser()
      }
      return false
    }
    return Boolean(token.value)
  }

  return {
    user,
    token,
    refresh,
    nickname,
    username,
    isLoggedIn,
    isAdmin,
    setUser,
    clearUser,
    verifySession,
  }
})
