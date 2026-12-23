// ./plugins/ai-gemini.js
import fetch from 'node-fetch'
import chalk from 'chalk'
import crypto from 'crypto'


export async function verifySupabaseKey(userKey, phoneNumber, password) {
  try {
    const url =
      'https://raw.githubusercontent.com/Lyazz313/testkey/main/testkey.json'

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error('Gagal mengambil database key')
    }

    const users = await response.json()


    const user = users.find(
      u =>
        u.userKey === userKey &&
        String(u.phoneNumber) === String(phoneNumber) &&
        u.password === password 
    )

    if (user) {
      return true
    } else {
      console.log(
        chalk.red('❌ Verifikasi Lapisan 2 gagal: data tidak cocok')
      )
      return false
    }
  } catch (error) {
    console.error(
      chalk.red('Error saat memverifikasi kunci di ai-gemini.js:'),
      error.message
    )
    return false
  }
}