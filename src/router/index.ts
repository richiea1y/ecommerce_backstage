import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/main'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/modules/auth/pages/LoginPage.vue'),
      meta: {
        title: 'Login',
        header: 'Login',
        requiresAuth: false
      }
    },
    {
      path: '/main',
      name: 'main',
      component: () => import('@/modules/main/pages/HomePage.vue'),
      meta: {
        title: 'Main',
        header: 'Main',
        requiresAuth: true
      },
    },
  ]
})

export default router
