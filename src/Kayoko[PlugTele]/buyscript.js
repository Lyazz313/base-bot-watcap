import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import config from '../../settings.js'
import { saveTransaction } from '../../lib/database.js'
import { createQris, checkStatus } from '../../lib/pakasir.js'


const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const SCRIPT_PATH = path.join(process.cwd(), 'storage/KayokoMultiverse.zip')


let scriptSessions = {}

const handler = async ({ conn, m, args }) => {
  const chatId = m.chat.id
  const price = config.prices?.script || 45000 

  if (args.length < 1) {
    return conn.sendMessage(chatId,
      '⚠️ <b>Format Salah</b>\n\n' +
      'Gunakan: <code>/buyscript [nama_pembeli]</code>\n' +
      'Contoh: <code>/buyscript Lyazz</code>',
      { parse_mode: 'HTML' }
    )
  }

  const buyerName = args.join(' ')
  scriptSessions[chatId] = { buyerName, price, isCancelled: false }

  await conn.sendMessage(chatId,
    `🛒 <b>KONFIRMASI PEMBELIAN SCRIPT</b>\n\n` +
    `📦 Item: <b>Script Bot Kayoko Multiverse</b>\n` +
    `👤 Buyer: <code>${buyerName}</code>\n` +
    `💰 Harga: <b>Rp ${price.toLocaleString('id-ID')}</b>\n\n` +
    `Apakah Anda yakin ingin membeli script ini?`,
    {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [
            { text: '✅ Ya, Beli', callback_data: 'buyscript_confirm' },
            { text: '❌ Batal', callback_data: 'buyscript_cancel' }
          ]
        ]
      }
    }
  )
}

/* ===== CALLBACK HANDLER ===== */
handler.callback = async ({ conn, callback_query, m }) => {
  const chatId = m.chat.id
  const data = callback_query.data
  const session = scriptSessions[chatId]

  if (!session) return

  // 1. Konfirmasi Beli -> Muncul QRIS
  if (data === 'buyscript_confirm') {
    const orderId = `SCR-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 100)}`
    session.orderId = orderId

    try {
      await conn.editMessageText('⏳ <i>Sedang membuat tagihan QRIS...</i>', { 
        chat_id: chatId, 
        message_id: m.message_id, 
        parse_mode: 'HTML' 
      })

      const qris = await createQris(orderId, session.price)
      const qrUrl = `https://quickchart.io/qr?size=400&text=${encodeURIComponent(qris.payment_number)}`

      await conn.deleteMessage(chatId, m.message_id).catch(() => {})

      const msgQris = await conn.sendPhoto(chatId, qrUrl, {
        caption:
          `💳 <b>TAGIHAN PEMBAYARAN SCRIPT</b>\n` +
          `══════════════════\n` +
          `👤 Buyer: <code>${session.buyerName}</code>\n` +
          `💰 Total: <b>Rp ${session.price.toLocaleString('id-ID')}</b>\n` +
          `🆔 Order ID: <code>${orderId}</code>\n` +
          `══════════════════\n` +
          `<i>Silakan scan QRIS di atas. File script akan dikirim otomatis setelah pembayaran lunas.</i>`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [[{ text: '❌ Batalkan Pesanan', callback_data: 'buyscript_cancel' }]]
        }
      })

      // Interval Cek Status
      const timer = setInterval(async () => {
        if (!scriptSessions[chatId] || scriptSessions[chatId].isCancelled) {
            return clearInterval(timer)
        }

        const status = await checkStatus(orderId, session.price)
        if (status?.status === 'paid' || status?.status === 'completed') {
          clearInterval(timer)
          await conn.deleteMessage(chatId, msgQris.message_id).catch(() => {})
          await sendScript(conn, chatId, callback_query.from, session)
        }
      }, 5000)

    } catch (err) {
      conn.sendMessage(chatId, '❌ Gagal membuat QRIS.')
    }
  }

  // 2. Batal
  if (data === 'buyscript_cancel') {
    if (scriptSessions[chatId]) scriptSessions[chatId].isCancelled = true
    delete scriptSessions[chatId]
    await conn.deleteMessage(chatId, m.message_id).catch(() => {})
    await conn.sendMessage(chatId, '🗑 <b>Pesanan script dibatalkan.</b>', { parse_mode: 'HTML' })
  }
}

/* ===== FUNGSI PENGIRIMAN FILE SCRIPT ===== */
async function sendScript(conn, chatId, userObj, session) {
  try {
    await conn.sendMessage(chatId, '✅ <b>Pembayaran Lunas!</b> Sedang mengirim file script...', { parse_mode: 'HTML' })

    if (!fs.existsSync(SCRIPT_PATH)) {
      return conn.sendMessage(chatId, '❌ <b>Error:</b> File script <code>KayokoMultiverse.zip</code> tidak ditemukan di folder <code>storage/</code>!')
    }

    // Kirim File Zip
    await conn.sendDocument(chatId, SCRIPT_PATH, {
      caption: `📦 <b>INI SCRIPT ANDA</b>\n\nTerima kasih telah membeli, <code>${session.buyerName}, jOIN GROUP: <b>WAJIB</b>\nhttps://chat.whatsapp.com/HqemOivfdWB74WglSAYDnk</code>!`,
      parse_mode: 'HTML'
    })

    // Simpan ke database.js
    saveTransaction({
      userId: userObj.id,
      username: userObj.username || session.buyerName,
      item: 'SCRIPT_BOT',
      amount: session.price,
      orderId: session.orderId,
      status: 'completed'
    })

    // Notifikasi ke Channel
    if (config.channelId) {
      const channelMsg =
        `🛍️ <b>TRANSAKSI SCRIPT SELESAI</b>\n` +
        `═══════════════════\n` +
        `👤 Buyer: <b>${userObj.first_name}</b>\n` +
        `📦 Barang: Script Bot Kayoko Multiverse\n` +
        `💵 Nominal: Rp ${session.price.toLocaleString('id-ID')}\n` +
        `🆔 Order ID: <code>${session.orderId}</code>\n` +
        `═══════════════════\n` +
        `✅ <i>Status: Lunas & Terkirim Otomatis</i>`

      await conn.sendMessage(config.channelId, channelMsg, { parse_mode: 'HTML' }).catch(() => {})
    }

    delete scriptSessions[chatId]

  } catch (err) {
    console.error(err)
    conn.sendMessage(chatId, '❌ Gagal mengirim script. Silakan hubungi Owner!')
  }
}

handler.command = ['buyscript', 'buysc']
handler.help = ['buyscript']
handler.tags = ['store']

export default handler
