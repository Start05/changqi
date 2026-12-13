import axios from 'axios'

type Envelope<T> = {
  success: boolean
  message: string | null
  data: T
}

export type Page<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

const sessionKey = 'study.session'

export function sessionStorageFor(remember: boolean): Storage {
  return remember ? localStorage : sessionStorage
}

export function readSession() {
  return sessionStorage.getItem(sessionKey) ?? localStorage.getItem(sessionKey)
}

export function writeSession(value: string, remember: boolean) {
  clearSession()
  sessionStorageFor(remember).setItem(sessionKey, value)
}

export function clearSession() {
  sessionStorage.removeItem(sessionKey)
  localStorage.removeItem(sessionKey)
}

type StoredSession = { user?: unknown; token?: string; refresh?: string; remember?: boolean }

function parseSession(): StoredSession | null {
  const raw = readSession()
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredSession
  } catch {
    clearSession()
    return null
  }
}

/** access token 存在 token 字段（兼容旧的 Token 认证会话）。 */
export function readAccessToken() {
  return parseSession()?.token ?? ''
}

export function updateSessionTokens(access: string, refresh?: string) {
  const session = parseSession()
  if (!session) return
  session.token = access
  if (refresh) session.refresh = refresh
  sessionStorageFor(Boolean(session.remember)).setItem(sessionKey, JSON.stringify(session))
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 100_000,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const access = readAccessToken()
  if (access) config.headers.Authorization = `Bearer ${access}`
  return config
})

let refreshPromise: Promise<string | null> | null = null

async function requestNewAccess(): Promise<string | null> {
  const refresh = parseSession()?.refresh
  if (!refresh) return null
  const { data } = await axios.post<{ access?: string; refresh?: string }>(
    `${api.defaults.baseURL}/auth/refresh/`,
    { refresh },
    { headers: { 'Content-Type': 'application/json' } },
  )
  if (!data?.access) return null
  updateSessionTokens(data.access, data.refresh)
  return data.access
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)
    const config = error.config as (typeof error.config & { _retried?: boolean }) | undefined
    const url = String(config?.url || '')
    const canRetry =
      error.response?.status === 401 &&
      Boolean(config) &&
      !config?._retried &&
      !url.includes('/auth/login/') &&
      !url.includes('/auth/refresh/') &&
      !url.includes('/auth/register/')

    if (canRetry && config) {
      config._retried = true
      try {
        refreshPromise = refreshPromise ?? requestNewAccess()
        const access = await refreshPromise
        if (access) {
          config.headers.set('Authorization', `Bearer ${access}`)
          return api(config)
        }
      } catch {
        // refresh 失败：清理会话，交给页面提示重新登录
      } finally {
        refreshPromise = null
      }
      clearSession()
    }
    return Promise.reject(error)
  },
)

export async function getData<T>(url: string, params?: object) {
  return (await api.get<Envelope<T>>(url, { params })).data.data
}

export async function postData<T>(url: string, body?: unknown) {
  return (await api.post<Envelope<T>>(url, body)).data.data
}

export async function patchData<T>(url: string, body: unknown) {
  return (await api.patch<Envelope<T>>(url, body)).data.data
}

export async function getAll<T>(url: string): Promise<T[]> {
  const results: T[] = []
  let page = 1
  while (true) {
    const response = await getData<Page<T>>(url, { page, page_size: 100 })
    results.push(...response.results)
    if (!response.next) return results
    page += 1
  }
}

/** 下载服务端生成的 Excel（blob 响应，文件名取自 Content-Disposition）。 */
export async function downloadExcel(url: string, body: unknown, fallbackName = 'export.xlsx') {
  const response = await api.post(url, body, { responseType: 'blob', timeout: 60_000 })
  const disposition = String(response.headers['content-disposition'] || '')
  const matched = /filename\*=UTF-8''([^;]+)/i.exec(disposition)
  const filename = matched ? decodeURIComponent(matched[1]) : fallbackName
  const blob = new Blob([response.data as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(link.href)
  return filename
}

export function apiMessage(error: unknown, fallback = '操作失败，请稍后重试。') {
  if (axios.isAxiosError<Envelope<unknown>>(error)) {
    const data = error.response?.data
    if (data && typeof data === 'object' && 'message' in data) return data.message || fallback
    return fallback
  }
  return fallback
}
