import fetch from 'node-fetch'
import moment from 'moment'

const handler = async ({ conn, m, text }) => {
  const chatId = m.chat.id
  const messageId = m.message_id
  const id = text?.trim()

  if (!id) {
    return await conn.sendMessage(chatId, `Masukkan ID lokasi.\n\nContoh: /jadwalsholat 2101\nGunakan /kotalist atau /carikota untuk melihat daftar kota.`, {
      reply_to_message_id: messageId
    })
  }

  await sendJadwalSholat({ conn, chatId, id, replyTo: messageId })
}

// 🔁 Untuk tombol callback sholat_<id>
handler.before = async (m, { conn }) => {
  if (!m.callback_query?.data?.startsWith('sholat_')) return
  const id = m.callback_query.data.replace('sholat_', '')
  const chatId = m.callback_query.message.chat.id
  const msgId = m.callback_query.message.message_id

  await sendJadwalSholat({ conn, chatId, id, replyTo: msgId })
  await conn.answerCallbackQuery(m.callback_query.id) // ⬅️ buat ngehilangin loading circle
}

async function sendJadwalSholat({ conn, chatId, id, replyTo }) {
  try {
    const today = moment().format('YYYY-MM-DD')
    const res = await fetch(`https://cloudku.us.kg/api/murotal/jadwal?id=${id}&time=${today}`)
    const json = await res.json()

    if (!json?.status || !json.result?.jadwal) {
      throw new Error('Data jadwal tidak ditemukan.')
    }

    const { lokasi, daerah, jadwal } = json.result
    const {
      tanggal, imsak, subuh, terbit, dhuha, dzuhur, ashar, maghrib, isya
    } = jadwal

    const text = `🕌 *Jadwal Sholat*\n\n` +
      `📍 Lokasi: *${lokasi}, ${daerah}*\n🗓️ Tanggal: ${tanggal}\n\n` +
      `- Imsak: ${imsak}\n- Subuh: ${subuh}\n- Terbit: ${terbit}\n- Dhuha: ${dhuha}\n- Dzuhur: ${dzuhur}\n- Ashar: ${ashar}\n- Maghrib: ${maghrib}\n- Isya: ${isya}`

    await conn.sendMessage(chatId, text, {
      reply_to_message_id: replyTo,
      parse_mode: 'Markdown'
    })
  } catch (err) {
    console.error('❌ Error sendJadwalSholat:', err)
    await conn.sendMessage(chatId, 'Gagal ambil jadwal. Pastikan ID kota benar.', {
      reply_to_message_id: replyTo
    })
  }
}

handler.command = ['jadwalsholat']
handler.tags = ['islami']
handler.help = ['jadwalsholat <id_kota>']
handler.private = false
handler.callback = /^sholat_/

export default handler
