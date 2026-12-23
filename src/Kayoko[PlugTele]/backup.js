import fs from 'fs'
import path from 'path'
import archiver from 'archiver'
import config from '../../settings.js'

// Menyiapkan folder backup di direktori utama
const backupDir = path.join(process.cwd(), 'backups')
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true })

const MAX_BACKUP = 5 
const ALLOWED_ID = String(config.ownerId) 
function clearOldBackup() {
  const files = fs.readdirSync(backupDir)
    .map(f => ({
      name: f,
      path: path.join(backupDir, f),
      time: fs.statSync(path.join(backupDir, f)).mtime.getTime()
    }))
    .sort((a, b) => b.time - a.time)

  if (files.length > MAX_BACKUP) {
    files.slice(MAX_BACKUP).forEach(f => {
      try { fs.unlinkSync(f.path) } catch (e) {}
    })
  }
}


async function createBackup(conn = null, chatId = null) {
  const rootDir = process.cwd()
  const backupName = `BACKUP-KAYOKO-${Date.now()}.zip`
  const backupPath = path.join(backupDir, backupName)

  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(backupPath)
    const archive = archiver('zip', { zlib: { level: 9 } })

    output.on('close', async () => {
      clearOldBackup()
      

      if (conn && chatId) {
        await conn.sendDocument(chatId, backupPath, {
          caption: `✅ <b>Backup Kayoko Multiverse Selesai</b>\n\n📅 Waktu: <code>${new Date().toLocaleString('id-ID')}</code>`,
          parse_mode: 'HTML'
        }).catch(err => console.error("Gagal kirim file backup:", err.message))
      }
      resolve(backupPath)
    })

    archive.on('error', err => reject(err))
    archive.pipe(output)

    // Memasukkan semua file kecuali yang tidak diperlukan
    archive.glob('**/*', {
      cwd: rootDir,
      ignore: [
        'node_modules/**',
        '.npm/**',
        'package-lock.json',
        'backups/**',
        '.git/**',
        backupName
      ]
    })

    archive.finalize()
  })
}

/* ===== HANDLER UTAMA (Command /backup) ===== */
const handler = async ({ conn, m }) => {
  const chatId = m.chat.id
  const userId = String(m.from.id)

  // Pengecekan akses Owner
  if (userId !== ALLOWED_ID) {
    return conn.sendMessage(chatId, '⛔ <b>Akses Ditolak:</b> Fitur ini hanya untuk Owner bot.', { parse_mode: 'HTML' })
  }

  try {
    await conn.sendMessage(chatId, '⏳ <i>Sedang mengompres file, mohon tunggu...</i>', { parse_mode: 'HTML' })
    await createBackup(conn, chatId)
  } catch (err) {
    console.error(err)
    conn.sendMessage(chatId, '❌ <b>Gagal membuat backup:</b> ' + err.message, { parse_mode: 'HTML' })
  }
}

// Fitur Auto Backup tiap 5 Jam (1000ms * 60s * 60m * 5)
setInterval(async () => {
  try {
    await createBackup()
    console.log('[SYSTEM] Auto Backup Success (5 Hours Interval)')
  } catch (e) {
    console.error('[SYSTEM] Auto Backup Failed:', e.message)
  }
}, 1000 * 60 * 60 * 5)

handler.command = ['backupsc', 'bck', 'backup']
export default handler
