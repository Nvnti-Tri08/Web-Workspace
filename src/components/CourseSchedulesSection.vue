<script setup lang="ts">
import { ref, onMounted } from 'vue'

// Struktur data jadwal kuliah
interface CourseSchedule {
  id: string
  name: string
  dayOfWeek: string
  startTime: string
  endTime: string
  room: string | null
  lecturer: string | null
}

const schedules = ref<CourseSchedule[]>([])
const isFormOpen = ref(false)
const isEditing = ref(false)
const editingId = ref('')

// Data form
const name = ref('')
const dayOfWeek = ref('Senin')
const startTime = ref('')
const endTime = ref('')
const room = ref('')
const lecturer = ref('')

const days = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
]

// Mengambil daftar jadwal kuliah
async function fetchSchedules() {
  try {
    const response = await fetch('/api/course-schedules')

    if (!response.ok) {
      throw new Error('Gagal mengambil jadwal kuliah')
    }

    const result = await response.json()

    // Mengambil data jadwal dari respons backend
    schedules.value = result.jadwal
  } catch (error) {
    console.error(error)
  }
}

// Membuka form tambah jadwal
function openForm() {
  isEditing.value = false
  editingId.value = ''
  resetForm()
  isFormOpen.value = true
}

// Membuka form edit jadwal
function openEditForm(schedule: CourseSchedule) {
  isEditing.value = true
  editingId.value = schedule.id

  name.value = schedule.name
  dayOfWeek.value = schedule.dayOfWeek
  startTime.value = schedule.startTime
  endTime.value = schedule.endTime
  room.value = schedule.room || ''
  lecturer.value = schedule.lecturer || ''

  isFormOpen.value = true
}

// Mengosongkan form
function resetForm() {
  name.value = ''
  dayOfWeek.value = 'Senin'
  startTime.value = ''
  endTime.value = ''
  room.value = ''
  lecturer.value = ''
}

// Menutup form
function closeForm() {
  isFormOpen.value = false
  resetForm()
}

// Menyimpan jadwal kuliah
async function saveSchedule() {
  if (!name.value || !startTime.value || !endTime.value) {
    alert('Nama mata kuliah dan waktu harus diisi.')
    return
  }

  if (endTime.value <= startTime.value) {
    alert('Jam selesai harus lebih besar dari jam mulai.')
    return
  }

  const data = {
    name: name.value,
    dayOfWeek: dayOfWeek.value,
    startTime: startTime.value,
    endTime: endTime.value,
    room: room.value,
    lecturer: lecturer.value,
  }

  try {
    const url = isEditing.value
      ? `/api/course-schedules/${editingId.value}`
      : '/api/course-schedules'

    const response = await fetch(url, {
      method: isEditing.value ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const result = await response.json()
      alert(result.message || 'Gagal menyimpan jadwal kuliah.')
      return
    }

    closeForm()
    await fetchSchedules()
  } catch (error) {
    console.error(error)
    alert('Terjadi kesalahan saat menyimpan jadwal.')
  }
}

// Menghapus jadwal kuliah
async function deleteSchedule(id: string) {
  if (!confirm('Yakin ingin menghapus jadwal kuliah ini?')) return

  try {
    const response = await fetch(`/api/course-schedules/${id}`, {
      method: 'DELETE',
    })

    if (!response.ok) {
      alert('Gagal menghapus jadwal kuliah.')
      return
    }

    await fetchSchedules()
  } catch (error) {
    console.error(error)
    alert('Terjadi kesalahan saat menghapus jadwal.')
  }
}

onMounted(fetchSchedules)
</script>

<template>
  <section class="course-schedules">
    <div class="course-header">
      <div>
        <h2>Jadwal Kuliah</h2>
        <p>Atur jadwal perkuliahanmu di sini.</p>
      </div>

      <button class="course-add-button" @click="openForm">
        + Tambah Jadwal
      </button>
    </div>

    <!-- Form tambah dan edit jadwal -->
    <div v-if="isFormOpen" class="course-form">
      <h3>{{ isEditing ? 'Edit Jadwal Kuliah' : 'Tambah Jadwal Kuliah' }}</h3>

      <form @submit.prevent="saveSchedule">
        <div class="course-form-grid">
          <label>
            Nama Mata Kuliah
            <input v-model="name" type="text" placeholder="Contoh: Pemrograman Web" required />
          </label>

          <label>
            Hari
            <select v-model="dayOfWeek">
              <option v-for="day in days" :key="day" :value="day">
                {{ day }}
              </option>
            </select>
          </label>

          <label>
            Jam Mulai
            <input v-model="startTime" type="time" required />
          </label>

          <label>
            Jam Selesai
            <input v-model="endTime" type="time" required />
          </label>

          <label>
            Ruangan
            <input v-model="room" type="text" placeholder="Contoh: Lab 2" />
          </label>
        </div>

        <div class="course-form-actions">
          <button type="button" class="course-cancel-button" @click="closeForm">
            Batal
          </button>
          <button type="submit" class="course-save-button">
            {{ isEditing ? 'Simpan Perubahan' : 'Simpan Jadwal' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Daftar jadwal kuliah -->
    <div v-if="schedules.length" class="course-list">
      <article
        v-for="schedule in schedules"
        :key="schedule.id"
        class="course-card"
      >
        <div class="course-card-info">
          <span class="course-day">{{ schedule.dayOfWeek }}</span>
          <h3>{{ schedule.name }}</h3>
          <p>{{ schedule.startTime }} – {{ schedule.endTime }}</p>
          <p v-if="schedule.room">Ruangan: {{ schedule.room }}</p>
          <p v-if="schedule.lecturer">Dosen: {{ schedule.lecturer }}</p>
        </div>

        <div class="course-card-actions">
          <button @click="openEditForm(schedule)">Edit</button>
          <button class="course-delete-button" @click="deleteSchedule(schedule.id)">
            Hapus
          </button>
        </div>
      </article>
    </div>

    <div v-else-if="!isFormOpen" class="course-empty">
      <p>Belum ada jadwal kuliah.</p>
      <span>Tambahkan jadwal kuliah pertamamu.</span>
    </div>
  </section>
</template>

<style scoped>
.course-schedules {
  padding: 24px;
  margin-bottom: 24px;
  background: #fff;
  border: 1px solid #eee8e5;
  border-radius: 12px;
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.course-header h2 {
  margin: 0 0 6px;
  color: #3d3030;
}

.course-header p,
.course-card p,
.course-empty span {
  color: #817777;
  font-size: 14px;
}

.course-add-button,
.course-save-button {
  background: #5b1825;
  color: white;
  border: none;
  border-radius: 7px;
  padding: 10px 16px;
  cursor: pointer;
}

.course-add-button:hover,
.course-save-button:hover {
  background: #3d101a;
}

.course-form {
  padding: 20px;
  margin-bottom: 20px;
  background: #faf8f6;
  border-radius: 10px;
}

.course-form h3 {
  margin-top: 0;
  color: #3d3030;
}

.course-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.course-form label {
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: #514747;
  font-size: 14px;
}

.course-form input,
.course-form select {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  border: 1px solid #ded7d3;
  border-radius: 7px;
  background: white;
  color: #3d3030;
}

.course-form-actions,
.course-card-actions {
  display: flex;
  gap: 8px;
  margin-top: 18px;
}

.course-form-actions button,
.course-card-actions button {
  padding: 9px 14px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
}

.course-cancel-button {
  background: #e9e4e0;
  color: #514747;
}

.course-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid #eee8e5;
}

.course-card:last-child {
  border-bottom: none;
}

.course-card h3 {
  margin: 10px 0;
  color: #3d3030;
}

.course-card p {
  margin: 5px 0;
}

.course-day {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 6px;
  background: #f1e8e7;
  color: #5b1825;
  font-size: 13px;
}

.course-card-actions button {
  background: #eee8e5;
  color: #514747;
}

.course-card-actions .course-delete-button {
  background: #f8e9e8;
  color: #a33b3b;
}

.course-empty {
  padding: 35px 10px;
  text-align: center;
}

.course-empty p {
  color: #514747;
  font-weight: 600;
}

@media (max-width: 600px) {
  .course-header,
  .course-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .course-form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
