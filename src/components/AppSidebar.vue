<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const isMenuOpen = ref(false)

function closeMenu() {
  isMenuOpen.value = false
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <button
        type="button"
        class="menu-toggle"
        :aria-expanded="isMenuOpen"
        aria-controls="sidebar-menu"
        :aria-label="isMenuOpen ? 'Tutup menu' : 'Buka menu'"
        @click="isMenuOpen = !isMenuOpen"
      >
        {{ isMenuOpen ? '✕' : '☰' }}
      </button>

      <h2 class="logo">Study Planner</h2>
    </div>

    <button
      v-if="isMenuOpen"
      type="button"
      class="menu-overlay"
      aria-label="Tutup menu"
      @click="closeMenu"
    ></button>

    <nav
      id="sidebar-menu"
      class="menu"
      :class="{ 'is-open': isMenuOpen }"
    >
      <RouterLink to="/" class="menu-item" @click="closeMenu">
        Dashboard
      </RouterLink>

      <RouterLink to="/subjects" class="menu-item" @click="closeMenu">
        Mata Kuliah
      </RouterLink>

      <RouterLink to="/schedule" class="menu-item" @click="closeMenu">
        Jadwal
      </RouterLink>

      <RouterLink to="/tasks" class="menu-item" @click="closeMenu">
        Tugas
      </RouterLink>

      <RouterLink to="/history" class="menu-item" @click="closeMenu">
        Riwayat Belajar
      </RouterLink>

      <RouterLink to="/profile" class="menu-item" @click="closeMenu">
        Profil
      </RouterLink>

      <button type="button" class="logout-button">
        Logout
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 250px;
  min-height: 100vh;
  padding: 24px 16px;
  box-sizing: border-box;
  background: #ffffff;
  border-right: 1px solid #eee8e7;
}

.sidebar-header {
  padding: 8px 12px 32px;
}

.logo {
  margin: 0;
  color: #922f3d;
  font-size: 22px;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.menu-item {
  padding: 12px;
  border-radius: 8px;
  color: #665b59;
  text-decoration: none;
}

.menu-item:hover,
.menu-item.router-link-active {
  background: #f7e9ea;
  color: #922f3d;
}

.logout-button {
  margin-top: auto;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #922f3d;
  text-align: left;
  cursor: pointer;
}

.logout-button:hover {
  background: #f7e9ea;
}

.menu-toggle {
  display: none;
}

.menu-overlay {
  display: none;
}

/* Tampilan HP dan tablet */
@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    min-height: auto;
    padding: 16px;
    box-sizing: border-box;
    border-right: none;
    border-bottom: 1px solid #eee8e7;
  }

  .sidebar-header {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    width: 100%;
    padding: 4px 0;
  }

  .logo {
    flex: 0 1 auto;
    margin: 0;
    padding: 0;
    font-size: 22px;
    white-space: nowrap;
  }

  .menu-toggle {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid #eee8e7;
    border-radius: 8px;
    background: #ffffff;
    color: #922f3d;
    font-size: 22px;
    cursor: pointer;
  }

  .menu-overlay {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 1000;
    width: 100%;
    height: 100%;
    padding: 0;
    border: none;
    background: rgba(0, 0, 0, 0.35);
  }

  .menu {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 1001;
    display: flex;
    flex-direction: column;
    width: 260px;
    max-width: 80%;
    padding: 24px 16px;
    box-sizing: border-box;
    background: #ffffff;
    box-shadow: 4px 0 16px rgba(0, 0, 0, 0.12);
    overflow-y: auto;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }

  .menu.is-open {
    transform: translateX(0);
  }

  .logout-button {
    margin-top: 16px;
  }
}
</style>