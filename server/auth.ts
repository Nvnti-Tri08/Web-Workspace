// Mengubah password menjadi hash
export async function hashPassword(password: string): Promise<string> {
  // Mengubah password menjadi data berbentuk byte
  const encoder = new TextEncoder()
  const data = encoder.encode(password)

  // Membuat salt acak untuk keamanan password
  const salt = crypto.getRandomValues(new Uint8Array(16))

  // Menghasilkan kunci menggunakan PBKDF2
  const key = await crypto.subtle.importKey(
    'raw',
    data,
    'PBKDF2',
    false,
    ['deriveBits'],
  )

  // Menghasilkan hash password
  const hash = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 600000,
      hash: 'SHA-256',
    },
    key,
    256,
  )

  // Menggabungkan salt dan hash menjadi teks
  const saltText = btoa(String.fromCharCode(...salt))
  const hashText = btoa(
    String.fromCharCode(...new Uint8Array(hash)),
  )

  // Mengembalikan salt dan hash untuk disimpan ke database
  return `${saltText}:${hashText}`
}

// Memeriksa apakah password cocok dengan hash yang tersimpan
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  // Memisahkan salt dan hash yang tersimpan
  const [saltText, hashText] = storedHash.split(':')

  // Memeriksa apakah format hash tersimpan lengkap
  if (!saltText || !hashText) {
    return false
  }

  // Mengubah salt dan hash dari teks menjadi data byte
  let salt: Uint8Array
  let originalHash: Uint8Array

  try {
    salt = Uint8Array.from(atob(saltText), (char) =>
      char.charCodeAt(0),
    )

    originalHash = Uint8Array.from(atob(hashText), (char) =>
      char.charCodeAt(0),
    )
  } catch {
    // Mengembalikan false jika format hash tidak valid
    return false
  }

  // Memastikan ukuran salt dan hash sesuai
  if (salt.length !== 16 || originalHash.length !== 32) {
    return false
  }

  // Mengubah password yang dimasukkan menjadi data byte
  const encoder = new TextEncoder()
  const data = encoder.encode(password)

  // Membuat kunci untuk proses verifikasi PBKDF2
  const key = await crypto.subtle.importKey(
    'raw',
    data,
    'PBKDF2',
    false,
    ['deriveBits'],
  )

  // Menghasilkan hash dari password yang dimasukkan
  const hash = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 600000,
      hash: 'SHA-256',
    },
    key,
    256,
  )

  // Membandingkan hash tanpa berhenti pada byte pertama yang berbeda
  const newHash = new Uint8Array(hash)

  if (newHash.length !== originalHash.length) {
    return false
  }

  let difference = 0

  for (let i = 0; i < newHash.length; i++) {
    difference |= newHash[i] ^ originalHash[i]
  }

  return difference === 0
}
