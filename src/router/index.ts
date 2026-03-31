import { createRouter, createWebHistory } from 'vue-router'
import ConsoleView from '../views/ConsoleView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'console-home',
      component: ConsoleView,
    },
    {
      path: '/session/:sessionId',
      name: 'console-session',
      component: ConsoleView,
    },
  ],
})

export default router
