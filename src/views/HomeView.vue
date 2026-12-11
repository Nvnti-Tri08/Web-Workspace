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
  background: #f8f4f2;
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
  border: 1px solid #e8e5e1;
  border-radius: 12px;
}

.summary-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f8eeee;
  color: #b85c5c;
  font-size: 24px;
}

.summary-card h2 {
  margin-bottom: 4px;
  color: #33302e;
  font-size: 26px;
}
</style>
