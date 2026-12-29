import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SubjectsView from '../views/SubjectsView.vue'

// Mengimpor halaman login dan registrasi
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'

// Mengimpor halaman detail mata kuliah
import SubjectDetailView from '../views/SubjectDetailView.vue'

// Mengimpor halaman Tugas dan Jadwal Belajar
import TasksView from '../views/TasksView.vue'
import SchedulesView from '../views/SchedulesView.vue'

// Mengatur navigasi halaman aplikasi
const router = createRouter({
  // Menggunakan sistem navigasi berdasarkan URL browser
  history: createWebHistory(import.meta.env.BASE_URL),

  // Daftar halaman yang tersedia
  routes: [
    {
      // Halaman awal langsung diarahkan ke register
      path: '/',
      redirect: '/register',
    },
    {
      // Halaman Dashboard
      path: '/dashboard',
      name: 'dashboard',
      component: HomeView,
    },
    {
      // Halaman daftar mata kuliah
      path: '/subjects',
      name: 'subjects',
      component: SubjectsView,
    },
    {
      // Halaman login
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      // Halaman registrasi
      path: '/register',
      name: 'register',
      component: RegisterView,
    },
    {
      // Halaman detail mata kuliah
      path: '/subjects/:id',
      name: 'subject-detail',
      component: SubjectDetailView,
    },
    {
      // Halaman daftar tugas
      path: '/tasks',
      name: 'tasks',
      component: TasksView,
    },
    {
      // Halaman jadwal belajar
      path: '/schedules',
      name: 'schedules',
      component: SchedulesView,
    },
  ],
})

// Memeriksa akses halaman sebelum pengguna berpindah
router.beforeEach((to) => {
  // Mengambil informasi pengguna dari localStorage
  const user = localStorage.getItem('study-planner-user')

  // Menentukan halaman yang membutuhkan login
  const isLoginRequired =
    to.path === '/dashboard' ||
    to.path === '/subjects' ||
    to.path.startsWith('/subjects/') ||
    to.path === '/tasks' ||
    to.path === '/schedules'

  // Mengarahkan pengguna ke login jika belum login
  if (isLoginRequired && !user) {
    return '/login'
  }

  // Mengarahkan pengguna yang sudah login ke Dashboard
  if (
    (to.path === '/login' || to.path === '/register') &&
    user
  ) {
    return '/dashboard'
  }
})

// Mengekspor router agar bisa digunakan di file lain
export default router
