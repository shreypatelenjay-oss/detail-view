import { createRouter, createWebHistory } from 'vue-router'
import { fetchSiblingIds } from '../services/recordService.js'
import { navModules } from '../config/appModules.js'
import { appConfig } from '../config/appConfig.js'
import RecordDetailView from '../views/RecordDetailView.vue'
import RecordEditView from '../views/RecordEditView.vue'

const routes = [
  {
    path: '/',
    redirect: () => {
      const first = navModules().find((m) => m.routable)
      return first ? `/${first.key}` : '/'
    },
  },
  {
    // Redirect /:module → first record id, resolved via the service.
    path: '/:module',
    component: { render: () => null },
    async beforeEnter(to, _from, next) {
      try {
        const ids = await fetchSiblingIds(to.params.module)
        if (ids.length) return next(`/${to.params.module}/${ids[0]}`)
      } catch {
        /* fall through to home */
      }
      next('/')
    },
  },
  {
    path: '/:module/:id',
    component: RecordDetailView,
  },
  {
    path: '/:module/:id/edit',
    component: RecordEditView,
  },
  {
    path: '/:module/:id/email',
    component: () => import('../views/EmailComposeView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

export const router = createRouter({
  // History mode resolved at boot from appConfig.basePath. Laravel embed sets
  // basePath = '/crm' (or whatever Blade route prefixes the SPA mount).
  history: createWebHistory(appConfig.basePath || '/'),
  routes,
})
