<template>
  <div class="dashboard">
    <h1>Dashboard</h1>

    <!-- Sapaan pengguna -->
    <section class="welcome-card">
      <div>
        <h2>Selamat datang, Asa!</h2>
        <p>Atur kegiatan belajarmu hari ini.</p>
      </div>
    </section>

    <!-- Ringkasan -->
    <section class="summary">
      <div class="summary-card">
        <div class="summary-icon">▣</div>
        <div>
          <h2>0</h2>
          <p>Mata Kuliah</p>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon">✓</div>
        <div>
          <h2>0</h2>
          <p>Tugas</p>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon">▦</div>
        <div>
          <h2>0</h2>
          <p>Jadwal Hari Ini</p>
        </div>
      </div>
    </section>

    <!-- Jadwal dan tugas -->
    <section class="dashboard-content">
      <div class="content-card">
        <h3>Jadwal Belajar</h3>

        <div class="activity-item">
          <div>
            <h4>Pemrograman Web</h4>
            <p>Belajar materi Vue.js</p>
          </div>
          <span>08.00</span>
        </div>

        <div class="activity-item">
          <div>
            <h4>Basis Data</h4>
            <p>Mempelajari query SQL</p>
          </div>
          <span>10.00</span>
        </div>
      </div>

      <div class="content-card">
        <h3>Tugas Terdekat</h3>

        <div class="activity-item">
          <div>
            <h4>Laporan Jaringan</h4>
            <p>Jaringan Komputer</p>
          </div>
          <span>12 Des</span>
        </div>

        <div class="activity-item">
          <div>
            <h4>Praktik SQL</h4>
            <p>Basis Data</p>
          </div>
          <span>14 Des</span>
        </div>
      </div>
    </section>

    <!-- Aktivitas terakhir -->
    <section class="content-card">
      <h3>Aktivitas Terakhir</h3>

      <div class="activity-item">
        <div>
          <h4>Belajar Pemrograman Web</h4>
          <p>Mempelajari materi Vue.js</p>
        </div>
        <span>Hari ini</span>
      </div>

      <div class="activity-item">
        <div>
          <h4>Mengerjakan tugas Basis Data</h4>
          <p>Mempelajari query SQL</p>
        </div>
        <span>Kemarin</span>
      </div>

      <div class="activity-item">
        <div>
          <h4>Belajar Jaringan Komputer</h4>
          <p>Mempelajari konfigurasi jaringan</p>
        </div>
        <span>2 hari lalu</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dashboard h1 {
  font-size: 28px;
  color: #33302e;
}

.welcome-card {
  padding: 28px;
  border-radius: 12px;
  background: #f5e9eb;
}

.welcome-card h2 {
  margin-bottom: 8px;
  color: #33302e;
}

.welcome-card p,
.summary-card p {
  color: #77716b;
}

.summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: #ffffff;
  border: 1px solid #eee8e7;
  border-radius: 12px;
}

.summary-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f7e9ea;
  color: #922f3d;
  font-size: 24px;
}

.summary-card h2 {
  margin-bottom: 4px;
  color: #33302e;
  font-size: 26px;
}

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.content-card {
  padding: 24px;
  background: #ffffff;
  border: 1px solid #eee8e7;
  border-radius: 12px;
}

.content-card h3 {
  margin-bottom: 20px;
  color: #33302e;
}

.activity-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #eee8e7;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-item h4 {
  margin-bottom: 6px;
  color: #33302e;
  font-size: 15px;
}

.activity-item p,
.activity-item span {
  color: #77716b;
  font-size: 13px;
}

/* Tampilan tablet dan HP */
@media (max-width: 768px) {
  .dashboard {
    width: 100%;
    min-width: 0;
    gap: 20px;
  }

  .dashboard h1 {
    font-size: 24px;
  }

  .welcome-card {
    padding: 20px;
  }

  .welcome-card h2 {
    font-size: 22px;
  }

  .summary {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .summary-card {
    padding: 18px;
  }

  .dashboard-content {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .content-card {
    min-width: 0;
    padding: 18px;
  }

  .activity-item {
    align-items: flex-start;
  }

  .activity-item > div {
    min-width: 0;
  }

  .activity-item span {
    flex-shrink: 0;
  }
}
</style>

