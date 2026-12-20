import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SubjectsView from '../views/SubjectsView.vue'
// Mengimpor halaman login dan registrasi
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'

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
    {
      // Halaman untuk masuk ke akun
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      // Halaman untuk membuat akun baru
      path: '/register',
      name: 'register',
      component: RegisterView,
    },
  ],
})

// Memeriksa session sebelum pengguna berpindah halaman
router.beforeEach((to) => {
  // Mengambil informasi pengguna dari localStorage
  const user = localStorage.getItem('study-planner-user')

  // Memeriksa apakah halaman membutuhkan login
  const isLoginRequired =
    to.path === '/' || to.path === '/subjects'

  // Mengarahkan pengguna ke login jika belum login
  if (isLoginRequired && !user) {
    return '/login'
  }

  // Mengarahkan pengguna ke Dashboard jika sudah login
  if (
    (to.path === '/login' || to.path === '/register') &&
    user
  ) {
    return '/'
  }
})

// Mengekspor router agar bisa digunakan di file lain
export default router