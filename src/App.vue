<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import AppSidebar from './components/AppSidebar.vue'
import AppHeader from './components/AppHeader.vue'

// Mengambil informasi halaman yang sedang dibuka
const route = useRoute()
</script>

<template>
  <!-- Jika halaman login atau registrasi -->
  <div v-if="route.path === '/login' || route.path === '/register'">
    <RouterView />
  </div>

  <!-- Jika halaman utama aplikasi -->
  <div v-else class="app-layout">
    <!-- Menampilkan sidebar -->
    <AppSidebar />

    <!-- Area konten utama -->
    <div class="main-content">
      <AppHeader />

      <!-- Menampilkan halaman berdasarkan route -->
      <main class="page-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
:global(*) /* Mengatur semua elemen */
{
  box-sizing: border-box;
}

:global(html),
:global(body),
:global(#app) {
  margin: 0;
  width: 100%;
  min-height: 100%;
}

/* Mengatur layout utama */
.app-layout 
{
  display: flex;
  min-height: 100vh;
  background: #ffffff;
}

/* Mengatur area konten utama */
.main-content 
{
  flex: 1;
  min-width: 0;
}

/* Mengatur jarak isi halaman */
.page-content 
{
  padding: 32px;
}

/* Mengatur tampilan untuk layar kecil */
@media (max-width: 768px) 
{
  .app-layout {
    flex-direction: column;
  }

  .main-content {
    width: 100%;
  }

  .page-content {
    padding: 20px 16px;
  }
}
</style>