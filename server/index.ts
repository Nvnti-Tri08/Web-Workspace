import { Hono } from 'hono'

const app = new Hono<{ Bindings: Env }>()

app.get('/api/hello', (c) => {
  return c.json({
    pesan: 'Halo! Backend Study Planner berhasil berjalan.',
  })
})

app.get('/api/db-check', async (c) => {
  const result = await c.env.DB
    .prepare('SELECT 1 AS angka')
    .first<{ angka: number }>()

  return c.json({
    pesan: 'Koneksi D1 berhasil!',
    hasil: result?.angka,
  })
})

export default app
