import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'

const router = createRouter({
  // Pages cannot rewrite arbitrary application routes to index.html.
  history: import.meta.env.MODE === 'github-pages'
    ? createWebHashHistory(import.meta.env.BASE_URL)
    : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/about',
      name: 'about',
      component: () => import('@/pages/AboutPage.vue'),
    },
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
  scrollBehavior: (to, _from, savedPosition) => {
    if (savedPosition) return savedPosition
    return to.hash ? { el: to.hash, top: 16 } : { top: 0 }
  },
})

export default router
