import PrimeVue from 'primevue/config'
// import Aura from '@primeuix/themes/aura'
import Lara from '@primeuix/themes/lara'
import 'primeicons/primeicons.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { Ripple } from 'primevue'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: Lara,
    options: {
      prefix: 'p',
      darkModeSelector: 'system',
      cssLayer: false,
    },
  },
  ripple: true,
})
app.use(ToastService)

app.directive('ripple', Ripple)
app.directive('tooltip', Tooltip)

app.mount('#app')
