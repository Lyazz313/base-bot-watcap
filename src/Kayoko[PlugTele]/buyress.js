import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import config from '../../settings.js'
import { saveTransaction } from '../../lib/database.js' 
import { createQris, checkStatus } from '../../lib/pakasir.js'


const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Pastikan folder database untuk reseller.json ada
const dbDir = path.join(process.cwd(), 'database')
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true })

const dbPath = path.join(dbDir, 'reseller.json')
const GROUP_ID = config.GROUP_RESELLER_ID || null

/**
 * Mengambil data reseller dari database/reseller.json
 */
const getRess = () => {
  if (!fs.existsSync(dbPath)) return {}
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
  } catch { return {} }
}

/**
 * Menyimpan data reseller ke database/reseller.json
 */
const saveRess = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
}

/**
 * Helper Tanggal WITA
 */
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' })

/* ===== HANDLER UTAMA (Command /buyress) ===== */
const handler = async ({ conn, m, args }) => {
  const chatId = m.chat.id
  // Mengambil harga dari settings.js (sesuaikan jika di settings namanya 'reseller' atau 'resseller')
  const PRICE = config.prices?.reseller || config.prices?.resseller || 1000 

  return conn.sendMessage(chatId,
    `🛒 <b>BELI RESELLER PANEL</b>\n` +
    `══════════════════\n` +
    `💼 Produk : <b>Reseller Panel</b>\n` +
    `🎯 Limit : <b>5 Create / Hari</b>\n` +
    `💰 Harga : <b>Rp ${PRICE.toLocaleString('id-ID')}</b>\n` +
    `⏳ Reset : <b>00:00 WITA</b>\n` +
    `══════════════════\n\n` +
    `<b>Apakah kamu yakin ingin membelinya?</b>`,
    {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [{ text: '✅ YA, BELI', callback_data: 'buyress_confirm' }],
          [{ text: '❌ BATAL', callback_data: 'buyress_cancel' }]
        ]
      }
    }
  )
}

/* ===== CALLBACK HANDLER (Tombol) ===== */
handler.callback = async ({ conn, callback_query, m }) => {
  const chatId = m.chat.id
  const data = callback_query.data
  const userObj = callback_query.from
  const PRICE = config.prices?.reseller || config.prices?.resseller || 1000

  // 1. Konfirmasi Pembelian (Generate QRIS)
  if (data === 'buyress_confirm') {
    const orderId = `RESS-${Date.now().toString().slice(-6)}`
    
    try {
      await conn.editMessageText('⏳ <i>Sedang membuat QRIS pembayaran...</i>', { 
        chat_id: chatId, 
        message_id: m.message_id,
        parse_mode: 'HTML' 
      })
      
      const qris = await createQris(orderId, PRICE)
      const qrUrl = `https://quickchart.io/qr?size=400&text=${encodeURIComponent(qris.payment_number)}`
      
      // Hapus pesan teks loading, ganti dengan foto QRIS
      await conn.deleteMessage(chatId, m.message_id).catch(() => {})
      
      const msgQris = await conn.sendPhoto(chatId, qrUrl, {
        caption: `🛒 <b>PEMBELIAN RESELLER PANEL</b>\n` +
                 `══════════════════\n` +
                 `💰 Harga : <b>Rp ${PRICE.toLocaleString('id-ID')}</b>\n` +
                 `🆔 Order ID : <code>${orderId}</code>\n` +
                 `══════════════════\n\n` +
                 `<i>Silakan scan QRIS di atas. Bot akan memproses otomatis jika pembayaran berhasil terdeteksi.</i>`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [[{ text: '❌ Batalkan', callback_data: 'buyress_cancel' }]]
        }
      })

      // Interval pengecekan status pembayaran
      const timer = setInterval(async () => {
        const status = await checkStatus(orderId, PRICE)
        if (status?.status === 'paid' || status?.status === 'completed') {
          clearInterval(timer)
          await conn.deleteMessage(chatId, msgQris.message_id).catch(() => {})
          await processAddRess(conn, chatId, userObj, orderId, PRICE)
        }
      }, 5000)

      // Auto stop check setelah 15 menit (opsional agar tidak membebani server)
      setTimeout(() => clearInterval(timer), 15 * 60000)

    } catch (err) {
      console.error(err)
      conn.sendMessage(chatId, '❌ <b>Gagal membuat QRIS.</b> Silakan coba lagi nanti.', { parse_mode: 'HTML' })
    }
  }

  // 2. Pembatalan
  if (data === 'buyress_cancel') {
    await conn.deleteMessage(chatId, m.message_id).catch(() => {})
    await conn.sendMessage(chatId, '🗑 <b>Pesanan reseller telah dibatalkan.</b>', { parse_mode: 'HTML' })
  }
}

/* ===== FUNGSI PROSES AKTIVASI RESELLER ===== */
async function processAddRess(conn, chatId, userObj, orderId, amount) {
  const ress = getRess()
  const userId = userObj.id

  // Jika sudah reseller, tidak perlu tambah lagi
  if (ress[userId]) {
    return conn.sendMessage(chatId, '⚠️ <b>Kamu sudah terdaftar sebagai reseller aktif.</b>', { parse_mode: 'HTML' })
  }

  // Daftarkan ke database reseller.json
  ress[userId] = {
    id: userId,
    username: userObj.username || '-',
    name: userObj.first_name,
    join: Date.now(),
    limit: 5,
    lastReset: today(),
    status: "active"
  }

  saveRess(ress)

  // Kirim pesan sukses ke pembeli
  await conn.sendMessage(chatId,
    `🎉 <b>RESELLER PANEL AKTIF!</b>\n` +
    `══════════════════\n` +
    `👤 Nama: <b>${userObj.first_name}</b>\n` +
    `🎯 Limit Harian: <b>5 Create</b>\n` +
    `⏳ Reset Limit: <b>00:00 WITA</b>\n` +
    `══════════════════\n\n` +
    `Sekarang kamu bisa menggunakan command: <code>/createpanel</code>\n\n` +
    (GROUP_ID ? `🔐 <b>Link Group Reseller:</b>\n👉 ${GROUP_ID}` : ''),
    { parse_mode: 'HTML' }
  )

  // Simpan riwayat transaksi ke database.js
  saveTransaction({
    userId,
    username: userObj.username || userObj.first_name,
    item: 'RESELLER_PANEL',
    amount,
    orderId,
    status: 'completed'
  })

  // Kirim log ke Channel Owner
  if (config.channelId) {
    const logText = `💼 <b>RESELLER BARU TERDAFTAR</b>\n\n` +
                    `👤 User: <b>${userObj.first_name}</b> (<code>${userId}</code>)\n` +
                    `💰 Harga: <b>Rp ${amount.toLocaleString('id-ID')}</b>\n` +
                    `🆔 Order: <code>${orderId}</code>\n` +
                    `✅ <i>Status: Berhasil ditambahkan otomatis.</i>`
    
    await conn.sendMessage(config.channelId, logText, { parse_mode: 'HTML' }).catch(() => {})
  }
}

handler.command = ['buyress']
export default handler
