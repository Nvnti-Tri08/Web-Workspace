<script setup lang="ts">
import { ref, onMounted } from 'vue'

// Menyimpan kondisi tampilan form
const showForm = ref(false)

// Menyimpan ID tugas yang sedang diedit
const editingTaskId = ref<string | null>(null)

// Menyimpan input tugas
const taskTitle = ref('')
const taskDescription = ref('')
const taskCourseScheduleId = ref('')
const taskDeadline = ref('')
const taskPriority = ref('medium')
const taskStatus = ref('pending')

// Menyimpan daftar jadwal kuliah
const courseSchedules = ref<
  {
    id: string
    name: string
  }[]
>([])

// Menyimpan daftar tugas
const tasks = ref<
  {
    id: string
    courseScheduleId: string | null
    title: string
    description: string | null
    deadline: number | null
    priority: string
    status: string
  }[]
>([])

// Menyimpan pesan kesalahan
const errorMessage = ref('')

// Menyimpan status proses
const isLoading = ref(false)
const isFetching = ref(false)

// Mengambil daftar tugas dari backend
async function fetchTasks() {
  isFetching.value = true

  try {
    const response = await fetch('/api/tasks')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengambil tugas.')
    }

    tasks.value = result.tugas
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    isFetching.value = false
  }
}

// Mengambil daftar jadwal kuliah untuk pilihan tugas
async function fetchCourseSchedules() {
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

// Mengambil data ketika halaman dibuka
onMounted(() => {
  fetchTasks()
  fetchCourseSchedules()
})

// Membuka form tambah tugas
function openForm() {
  editingTaskId.value = null
  taskTitle.value = ''
  taskDescription.value = ''
  taskCourseScheduleId.value = ''
  taskDeadline.value = ''
  taskPriority.value = 'medium'
  taskStatus.value = 'pending'
  errorMessage.value = ''
  showForm.value = true
}

// Membuka form edit tugas
function openEditForm(task: (typeof tasks.value)[number]) {
  editingTaskId.value = task.id
  taskTitle.value = task.title
  taskDescription.value = task.description || ''
  taskCourseScheduleId.value = task.courseScheduleId || ''
  taskDeadline.value = task.deadline
    ? new Date(task.deadline * 1000).toISOString().slice(0, 10)
    : ''
  taskPriority.value = task.priority
  taskStatus.value = task.status
  errorMessage.value = ''
  showForm.value = true
}

// Menutup form dan mengosongkan input
function closeForm() {
  showForm.value = false
  editingTaskId.value = null
  errorMessage.value = ''
}

// Menyimpan atau memperbarui tugas
async function saveTask() {
  const title = taskTitle.value.trim()

  if (!title) {
    errorMessage.value = 'Judul tugas harus diisi.'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    // Mengubah tanggal menjadi timestamp
    const deadline = taskDeadline.value
      ? Math.floor(new Date(`${taskDeadline.value}T00:00:00`).getTime() / 1000)
      : null

    // Menentukan URL dan metode berdasarkan proses
    const url = editingTaskId.value
      ? `/api/tasks/${editingTaskId.value}`
      : '/api/tasks'

    const method = editingTaskId.value ? 'PUT' : 'POST'

    // Mengirim data tugas ke backend
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        description: taskDescription.value.trim(),
        courseScheduleId: taskCourseScheduleId.value || null,
        deadline,
        priority: taskPriority.value,
        status: taskStatus.value,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menyimpan tugas.')
    }

    await fetchTasks()
    closeForm()
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    isLoading.value = false
  }
}

// Menghapus tugas
async function deleteTask(taskId: string) {
  const confirmed = window.confirm('Yakin ingin menghapus tugas ini?')

  if (!confirmed) return

  try {
    const response = await fetch(`/api/tasks/${taskId}`, {
      method: 'DELETE',
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menghapus tugas.')
    }

    await fetchTasks()
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  }
}

// Mengubah status tugas menjadi teks
function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: 'Belum dikerjakan',
    in_progress: 'Sedang dikerjakan',
    completed: 'Selesai',
  }

  return labels[status] || status
}

// Mengubah prioritas tugas menjadi teks
function getPriorityLabel(priority: string) {
  const labels: Record<string, string> = {
    low: 'Rendah',
    medium: 'Sedang',
    high: 'Tinggi',
  }

  return labels[priority] || priority
}

// Mengubah timestamp menjadi tanggal yang mudah dibaca
function formatDeadline(deadline: number | null) {
  if (!deadline) return 'Tidak ada deadline'

  return new Date(deadline * 1000).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>

<template>
  <section class="tasks-page">
    <div class="page-header">
      <div>
        <h1>Tugas</h1>
        <p>Catat dan pantau tugas kuliahmu agar tidak terlewat.</p>
      </div>

      <button class="add-button" @click="openForm">
        + Tambah Tugas
      </button>
    </div>

    <!-- Form tambah dan edit tugas -->
    <div v-if="showForm" class="form-card">
      <h3>{{ editingTaskId ? 'Edit Tugas' : 'Tambah Tugas' }}</h3>

      <form @submit.prevent="saveTask">
        <div class="form-group">
          <label for="task-title">Judul Tugas</label>
          <input
            id="task-title"
            v-model="taskTitle"
            type="text"
            placeholder="Contoh: Membuat laporan praktikum"
            required
          />
        </div>

        <div class="form-group">
          <label for="task-description">Deskripsi (Opsional)</label>
          <textarea
            id="task-description"
            v-model="taskDescription"
            rows="3"
            placeholder="Tambahkan keterangan tugas"
          ></textarea>
        </div>

        <div class="form-group">
          <label for="task-subject">Mata Kuliah (Opsional)</label>
          <select id="task-subject" v-model="taskCourseScheduleId">
            <option value="">Tanpa mata kuliah</option>
            <option
              v-for="courseSchedule in courseSchedules"
              :key="courseSchedule.id"
              :value="courseSchedule.id"
            >
              {{ courseSchedule.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="task-deadline">Deadline</label>
          <input id="task-deadline" v-model="taskDeadline" type="date" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="task-priority">Prioritas</label>
            <select id="task-priority" v-model="taskPriority">
              <option value="low">Rendah</option>
              <option value="medium">Sedang</option>
              <option value="high">Tinggi</option>
            </select>
          </div>

          <div class="form-group">
            <label for="task-status">Status</label>
            <select id="task-status" v-model="taskStatus">
              <option value="pending">Belum dikerjakan</option>
              <option value="in_progress">Sedang dikerjakan</option>
              <option value="completed">Selesai</option>
            </select>
          </div>
        </div>

        <p v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </p>

        <div class="form-actions">
          <button type="button" class="cancel-button" @click="closeForm">
            Batal
          </button>

          <button type="submit" class="save-button" :disabled="isLoading">
            {{ isLoading ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Menampilkan daftar tugas -->
    <div v-else-if="isFetching" class="empty-state">
      <p>Memuat tugas...</p>
    </div>

    <div v-else-if="tasks.length === 0" class="empty-state">
      <h3>Belum ada tugas</h3>
      <p>Tambahkan tugas pertamamu untuk mulai mengatur pekerjaan kuliah.</p>
    </div>

    <div v-else class="task-list">
      <div v-for="task in tasks" :key="task.id" class="task-card">
        <div class="task-info">
          <h3>{{ task.title }}</h3>

          <p v-if="task.description">{{ task.description }}</p>

          <span class="task-detail">
            Deadline: {{ formatDeadline(task.deadline) }}
          </span>

          <div class="task-labels">
            <span class="priority-label">
              Prioritas: {{ getPriorityLabel(task.priority) }}
            </span>

            <span class="status-label">
              {{ getStatusLabel(task.status) }}
            </span>
          </div>
        </div>

        <div class="task-actions">
          <button class="edit-button" @click="openEditForm(task)">
            Edit
          </button>

          <button class="delete-button" @click="deleteTask(task.id)">
            Hapus
          </button>
        </div>
      </div>
    </div>

    <p v-if="errorMessage && !showForm" class="error-message">
      {{ errorMessage }}
    </p>
  </section>
</template>

<style scoped>
/* Mengatur halaman utama tugas */
.tasks-page {
  width: 100%;
}

/* Mengatur posisi judul dan tombol */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header h1 {
  color: #302b2a;
  font-size: 24px;
  font-weight: 700;
}

.page-header p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

/* Mengatur tombol tambah */
.add-button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: #5b1825;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.add-button:hover {
  background: #3d101a;
}

/* Mengatur tampilan form */
.form-card {
  padding: 24px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  background: white;
}

.form-card h3 {
  margin-bottom: 20px;
  color: #302b2a;
  font-size: 18px;
}

/* Mengatur input form */
.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #302b2a;
  font-size: 14px;
  font-weight: 600;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  outline: none;
  background: white;
  color: #302b2a;
  font: inherit;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  border-color: #5b1825;
}

.form-group textarea {
  resize: vertical;
}

/* Mengatur dua kolom input */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

/* Mengatur tombol form */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-button,
.save-button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.cancel-button {
  background: #f1efeb;
  color: #302b2a;
}

.save-button {
  background: #5b1825;
  color: white;
}

.save-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mengatur daftar tugas */
.task-list {
  display: grid;
  gap: 16px;
}

/* Mengatur kartu tugas */
.task-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  background: white;
}

.task-info h3 {
  color: #302b2a;
  font-size: 17px;
}

.task-info p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

.task-detail {
  display: block;
  margin-top: 10px;
  color: #77716b;
  font-size: 13px;
}

/* Mengatur label prioritas dan status */
.task-labels {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.priority-label,
.status-label {
  padding: 5px 9px;
  border-radius: 6px;
  background: #f1efeb;
  color: #5b1825;
  font-size: 12px;
  font-weight: 600;
}

/* Mengatur tombol edit dan hapus */
.task-actions {
  display: flex;
  gap: 8px;
}

.edit-button,
.delete-button {
  padding: 8px 14px;
  border: none;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.edit-button {
  background: #f1efeb;
  color: #302b2a;
}

.delete-button {
  background: #fbe9e9;
  color: #c0392b;
}

/* Mengatur tampilan ketika belum ada tugas */
.empty-state {
  padding: 48px 24px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  background: white;
  text-align: center;
}

.empty-state h3 {
  color: #302b2a;
  font-size: 18px;
}

.empty-state p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

/* Mengatur pesan kesalahan */
.error-message {
  margin-top: 12px;
  color: #c0392b;
  font-size: 14px;
}

/* Menyesuaikan tampilan layar kecil */
@media (max-width: 600px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .add-button {
    width: 100%;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .task-card {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
