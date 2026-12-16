
import '@mdi/font/css/materialdesignicons.css'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { VPie } from 'vuetify/labs/VPie'

export default defineNuxtPlugin((app) => {
  const vuetify = createVuetify({
    components: {
      VPie,
    },
    theme:{
        defaultTheme:'light'
    }
  })
  app.vueApp.use(vuetify)
})
