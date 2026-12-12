export default defineNuxtConfig({
  compatibilityDate:'2025-07-15',
  devtools:{enabled:false},
  routeRules:{
    '/help':{prerender:true},
    '/desk':{ssr:false}
  }
})
