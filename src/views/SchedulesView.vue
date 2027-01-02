<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CourseSchedulesSection from '../components/CourseSchedulesSection.vue'

// Menyimpan data jadwal belajar
interface Schedule {
  id: string
  courseScheduleId: string | null
  title: string
  studyDate: string
  startTime: string
  endTime: string
  description: string | null
  status: string
}

// Menyimpan data jadwal kuliah
interface CourseSchedule {
  id: string
  name: string
}

// Mengatur kondisi form
const showForm = ref(false)
const editingScheduleId = ref<string | null>(null)

// Menyimpan isi form jadwal
const scheduleTitle = ref('')
const scheduleCourseScheduleId = ref('')
const scheduleDate = ref('')
const scheduleStartTime = ref('')
const scheduleEndTime = ref('')
const scheduleDescription = ref('')
const scheduleStatus = ref('pending')

// Menyimpan data dari database
const schedules = ref<Schedule[]>([])
const courseSchedules = ref<CourseSchedule[]>([])

// Mengatur pesan dan kondisi loading
const errorMessage = ref('')
const isLoading = ref(false)
const isFetching = ref(false)

// Mengambil daftar jadwal belajar dari backend
const fetchSchedules = async () => {
  isFetching.value = true
  errorMessage.value = ''

  try {
    const response = await fetch('/api/schedules')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengambil jadwal.')
    }

    schedules.value = result.jadwal
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    isFetching.value = false
  }
}

// Mengambil daftar jadwal kuliah untuk pilihan mata kuliah
const fetchCourseSchedules = async () => {
  try {
    const response = await fetch('/api/course-schedules')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengambil jadwal kuliah.')
    }

    courseSchedules.value = result.jadwal
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  }
}

// Membuka form untuk menambah jadwal
const openForm = () => {
  editingScheduleId.value = null
  scheduleTitle.value = ''
  scheduleCourseScheduleId.value = ''
  scheduleDate.value = ''
  scheduleStartTime.value = ''
  scheduleEndTime.value = ''
  scheduleDescription.value = ''
  scheduleStatus.value = 'pending'
  errorMessage.value = ''
  showForm.value = true
}

// Membuka form untuk mengedit jadwal
const openEditForm = (schedule: Schedule) => {
  editingScheduleId.value = schedule.id
  scheduleTitle.value = schedule.title
  scheduleCourseScheduleId.value = schedule.courseScheduleId || ''
  scheduleDate.value = schedule.studyDate
  scheduleStartTime.value = schedule.startTime
  scheduleEndTime.value = schedule.endTime
  scheduleDescription.value = schedule.description || ''
  scheduleStatus.value = schedule.status
  errorMessage.value = ''
  showForm.value = true
}

// Menutup form jadwal
const closeForm = () => {
  showForm.value = false
  errorMessage.value = ''
}

// Menyimpan jadwal baru atau perubahan jadwal
const saveSchedule = async () => {
  errorMessage.value = ''

  // Memeriksa kelengkapan data jadwal
  if (
    !scheduleTitle.value.trim() ||
    !scheduleDate.value ||
    !scheduleStartTime.value ||
    !scheduleEndTime.value
  ) {
    errorMessage.value = 'Judul, tanggal, dan jam wajib diisi.'
    return
  }

  // Memastikan jam selesai setelah jam mulai
  if (scheduleEndTime.value <= scheduleStartTime.value) {
    errorMessage.value = 'Jam selesai harus setelah jam mulai.'
    return
  }

  isLoading.value = true

  // Menyiapkan data yang dikirim ke backend
  const scheduleData = {
    courseScheduleId: scheduleCourseScheduleId.value || null,
    title: scheduleTitle.value.trim(),
    studyDate: scheduleDate.value,
    startTime: scheduleStartTime.value,
    endTime: scheduleEndTime.value,
    description: scheduleDescription.value.trim() || null,
    status: scheduleStatus.value,
  }

  try {
    // Menentukan alamat dan metode berdasarkan kondisi form
    const url = editingScheduleId.value
      ? `/api/schedules/${editingScheduleId.value}`
      : '/api/schedules'

    const method = editingScheduleId.value ? 'PUT' : 'POST'

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(scheduleData),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menyimpan jadwal.')
    }

    // Memperbarui daftar jadwal setelah berhasil disimpan
    await fetchSchedules()
    closeForm()
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    isLoading.value = false
  }
}

// Menghapus jadwal berdasarkan ID
const deleteSchedule = async (id: string) => {
  // Meminta konfirmasi sebelum menghapus jadwal
  if (!confirm('Yakin ingin menghapus jadwal ini?')) {
    return
  }

  try {
    const response = await fetch(`/api/schedules/${id}`, {
      method: 'DELETE',
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menghapus jadwal.')
    }

    // Memuat ulang daftar jadwal
    await fetchSchedules()
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  }
}

// Mengambil nama mata kuliah berdasarkan ID jadwal kuliah
const getCourseScheduleName = (courseScheduleId: string | null) => {
  if (!courseScheduleId) return ''

  const courseSchedule = courseSchedules.value.find(
    (item) => item.id === courseScheduleId,
  )

  return courseSchedule?.name || ''
}

// Mengubah tanggal menjadi format Indonesia
const formatDate = (date: string) => {
  return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Mengambil data saat halaman pertama kali dibuka
onMounted(() => {
  fetchSchedules()
  fetchCourseSchedules()
})
</script>

<template>
  <CourseSchedulesSection />

  <div class="schedules-page">
    <!-- Judul halaman dan tombol tambah jadwal -->
    <div class="page-header">
      <div>
        <h1>Jadwal Belajar</h1>
        <p>Atur waktu belajar agar kegiatan kuliahmu lebih terencana.</p>
      </div>

      <button class="add-button" @click="openForm">
        + Tambah Jadwal
      </button>
    </div>

    <!-- Form tambah dan edit jadwal -->
    <div v-if="showForm" class="form-card">
      <h2>{{ editingScheduleId ? 'Edit Jadwal' : 'Tambah Jadwal' }}</h2>

      <form @submit.prevent="saveSchedule">
        <div class="form-group">
          <label>Nama Kegiatan</label>
          <input
            v-model="scheduleTitle"
            type="text"
            placeholder="Contoh: Belajar Basis Data"
            required
          />
        </div>

        <div class="form-group">
          <label>Mata Kuliah</label>
          <select v-model="scheduleCourseScheduleId">
            <option value="">Tidak memilih mata kuliah</option>
            <option
              v-for="courseSchedule in courseSchedules"
              :key="courseSchedule.id"
              :value="courseSchedule.id"
            >
              {{ courseSchedule.name }}
            </option>
          </select>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Tanggal Belajar</label>
            <input v-model="scheduleDate" type="date" required />
          </div>

          <div class="form-group">
            <label>Jam Mulai</label>
            <input v-model="scheduleStartTime" type="time" required />
          </div>

          <div class="form-group">
            <label>Jam Selesai</label>
            <input v-model="scheduleEndTime" type="time" required />
          </div>
        </div>

        <div class="form-group">
          <label>Deskripsi</label>
          <textarea
            v-model="scheduleDescription"
            placeholder="Tuliskan materi atau target belajar..."
            rows="3"
          ></textarea>
        </div>

        <div class="form-group">
          <label>Status</label>
          <select v-model="scheduleStatus">
            <option value="pending">Belum dimulai</option>
            <option value="in_progress">Sedang berlangsung</option>
            <option value="completed">Selesai</option>
          </select>
        </div>

        <!-- Menampilkan pesan kesalahan -->
        <p v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </p>

        <div class="form-actions">
          <button
            type="button"
            class="cancel-button"
            @click="closeForm"
          >
            Batal
          </button>

          <button
            type="submit"
            class="save-button"
            :disabled="isLoading"
          >
            {{ isLoading ? 'Menyimpan...' : 'Simpan Jadwal' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Menampilkan pesan kesalahan pengambilan data -->
    <p v-if="errorMessage && !showForm" class="error-message">
      {{ errorMessage }}
    </p>

    <!-- Kondisi ketika data sedang dimuat -->
    <div v-if="isFetching" class="empty-message">
      Memuat jadwal belajar...
    </div>

    <!-- Kondisi ketika belum ada jadwal -->
    <div
      v-else-if="schedules.length === 0"
      class="empty-message"
    >
      <h3>Belum ada jadwal belajar</h3>
      <p>Tambahkan jadwal agar waktu belajarmu lebih teratur.</p>
    </div>

    <!-- Daftar jadwal belajar -->
    <div v-else class="schedule-list">
      <div
        v-for="schedule in schedules"
        :key="schedule.id"
        class="schedule-card"
      >
        <div class="schedule-content">
          <h3>{{ schedule.title }}</h3>

          <p v-if="getCourseScheduleName(schedule.courseScheduleId)">
            {{ getCourseScheduleName(schedule.courseScheduleId) }}
          </p>

          <p class="schedule-date">
            {{ formatDate(schedule.studyDate) }}
          </p>

          <p class="schedule-time">
            {{ schedule.startTime }} - {{ schedule.endTime }}
          </p>

          <p v-if="schedule.description" class="schedule-description">
            {{ schedule.description }}
          </p>

          <span
            class="status-label"
            :class="schedule.status"
          >
            {{
              schedule.status === 'completed'
                ? 'Selesai'
                : schedule.status === 'in_progress'
                  ? 'Sedang berlangsung'
                  : 'Belum dimulai'
            }}
          </span>
        </div>

        <!-- Tombol untuk mengubah dan menghapus jadwal -->
        <div class="schedule-actions">
          <button
            class="edit-button"
            @click="openEditForm(schedule)"
          >
            Edit
          </button>

          <button
            class="delete-button"
            @click="deleteSchedule(schedule.id)"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Mengatur tampilan utama halaman */
.schedules-page {
  padding: 30px 36px;
  color: #302b2a;
}

/* Mengatur judul dan tombol tambah */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 40px;
}

.page-header h1 {
  margin: 0 0 14px;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: #77716b;
}

/* Mengatur tombol utama */
.add-button,
.save-button {
  background: #5b1825;
  color: white;
  border: none;
  border-radius: 9px;
  padding: 13px 18px;
  cursor: pointer;
}

.add-button:hover,
.save-button:hover {
  background: #3d101a;
}

/* Mengatur kotak form */
.form-card {
  padding: 25px;
  margin-bottom: 25px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
}

.form-card h2 {
  margin-top: 0;
  font-size: 21px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 18px;
  flex: 1;
}

.form-group label {
  font-weight: 600;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px;
  border: 1px solid #dedad5;
  border-radius: 8px;
  font: inherit;
  color: #302b2a;
  background: white;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: 1px solid #5b1825;
  border-color: #5b1825;
}

.form-row {
  display: flex;
  gap: 15px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-button,
.edit-button {
  background: #f0efec;
  color: #302b2a;
  border: none;
  border-radius: 8px;
  padding: 11px 16px;
  cursor: pointer;
}

.save-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mengatur tampilan daftar jadwal */
.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.schedule-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 25px;
  border: 1px solid #e5e1dc;
  border-radius: 13px;
  background: white;
}

.schedule-content h3 {
  margin: 0 0 14px;
  font-size: 19px;
}

.schedule-content p {
  margin: 8px 0;
  color: #77716b;
}

.schedule-time {
  font-weight: 600;
}

.schedule-actions {
  display: flex;
  gap: 10px;
}

.edit-button,
.delete-button {
  font-weight: 600;
}

.delete-button {
  background: #faeaea;
  color: #b83232;
  border: none;
  border-radius: 8px;
  padding: 11px 16px;
  cursor: pointer;
}

/* Mengatur label status jadwal */
.status-label {
  display: inline-block;
  margin-top: 8px;
  padding: 6px 11px;
  border-radius: 6px;
  background: #f0efec;
  color: #5b1825;
  font-size: 13px;
  font-weight: 600;
}

/* Mengatur pesan ketika data kosong */
.empty-message {
  padding: 35px;
  text-align: center;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  color: #77716b;
}

.empty-message h3 {
  color: #302b2a;
}

/* Mengatur pesan kesalahan */
.error-message {
  color: #b83232;
  margin-bottom: 15px;
}

/* Menyesuaikan tampilan layar kecil */
@media (max-width: 700px) {
  .schedules-page {
    padding: 20px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .form-row {
    flex-direction: column;
    gap: 0;
  }

  .schedule-card {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
