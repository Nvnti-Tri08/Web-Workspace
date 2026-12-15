import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SubjectsView from '../views/SubjectsView.vue'

// Mengatur navigasi halaman aplikasi
const router = createRouter({
  // Menggunakan sistem navigasi berdasarkan URL browser
  history: createWebHistory(import.meta.env.BASE_URL),

  // Daftar halaman yang tersedia
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: HomeView,
    },
    {
      // Halaman untuk menampilkan daftar mata kuliah
      path: '/subjects',
      name: 'subjects',
      component: SubjectsView,
    },
  ],
})

// Mengekspor router agar bisa digunakan di file lain
export default router