import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'birth-input',
      component: () => import('@/pages/BirthInputPage.vue'),
    },
    {
      path: '/location',
      name: 'location-search',
      component: () => import('@/pages/LocationSearchPage.vue'),
    },
    {
      path: '/reading',
      name: 'divination-loading',
      component: () => import('@/pages/DivinationLoadingPage.vue'),
    },
    {
      path: '/horoscope',
      name: 'horoscope',
      component: () => import('@/pages/HoroscopePage.vue'),
    },
    {
      path: '/legal',
      name: 'legal',
      component: () => import('@/pages/LegalPage.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
