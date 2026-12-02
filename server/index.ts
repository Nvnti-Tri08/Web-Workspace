import { Hono } from 'hono'

const app = new Hono()

app.get('/api/hello', (c) => {
  return c.json({
    pesan: 'Halo! Backend Study Planner berhasil berjalan.',
  })
})

export default app