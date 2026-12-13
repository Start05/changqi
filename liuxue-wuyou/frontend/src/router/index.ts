import { createRouter, createWebHistory } from 'vue-router'
import IndexPage from '@/pages/IndexPage.vue'
import { useUserStore } from '@/stores/userStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: IndexPage },
    {
      path: '/account',
      name: 'account',
      component: () => import('@/pages/AccountPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/nations-recommendation',
      name: 'nations-recommendation',
      component: () => import('@/pages/NationsAndSchoolRecommendation.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/gpa-management',
      name: 'gpa-management',
      component: () => import('@/pages/GpaManagement.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/intelligent-planning',
      name: 'intelligent-planning',
      component: () => import('@/pages/IntelligentPlanning.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/system-management',
      name: 'system-management',
      component: () => import('@/pages/SystemManagement.vue'),
      meta: { requiresAuth: true, admin: true },
    },
    {
      path: '/user-profiles',
      name: 'user-profiles',
      component: () => import('@/pages/UserProfiles.vue'),
      meta: { requiresAuth: true, admin: true },
    },
    {
      path: '/agencies-join',
      name: 'agencies-join',
      component: () => import('@/pages/AgenciesJoin.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/agencies-send-email',
      name: 'agencies-send-email',
      component: () => import('@/pages/AgenciesSendEmail.vue'),
      meta: { requiresAuth: true, admin: true },
    },
  ],
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return
  const user = useUserStore()
  if (!(await user.verifySession())) {
    return { name: 'home', query: { login: '1', redirect: to.fullPath } }
  }
  if (to.meta.admin && !user.isAdmin) {
    return { name: 'home', query: { forbidden: '1' } }
  }
})

export default router
