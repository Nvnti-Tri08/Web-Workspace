// Mengambil CSS utama aplikasi
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Membuat aplikasi Vue
const app = createApp(App)

// Menyiapkan Pinia untuk mengelola state
const pinia = createPinia()

// Memasang Pinia dan Vue Router ke aplikasi
app.use(pinia)
app.use(router)

// Menampilkan aplikasi pada elemen dengan ID app
app.mount('#app')