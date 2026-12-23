// ./lib/scrape.js

import fetch from 'node-fetch'
import chalk from 'chalk'

export async function verifyScrapeKey(userKey, phoneNumber, password) {
  try {
    const database_user =
      'https://raw.githubusercontent.com/Lyazz313/testkey/main/testkey.json'

    const response = await fetch(database_user)

    if (!response.ok) {
      throw new Error('Gagal mengambil database user')
    }

    const users = await response.json() 

    const user = users.find(
      u =>
        u.userKey === userKey &&
        String(u.phoneNumber) === String(phoneNumber) &&
        u.password === password
    )

    if (user) {
      console.log(chalk.green('✅ Verifikasi berhasil'))
      return true
    } else {
      console.log(chalk.red('❌ Verifikasi gagal: data tidak cocok'))
      return false
    }
  } catch (error) {
    console.error(
      chalk.red('Error saat memverifikasi kunci di scrape.js:'),
      error.message
    )
    return false
  }
}