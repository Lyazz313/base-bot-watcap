import fetch from 'node-fetch'

const handler = async ({ conn, m, text }) => {
  const chatId = m.chat.id
  const messageId = m.message_id

  const keyword = text?.trim()
  if (!keyword) {
    return await conn.sendMessage(chatId, 'Masukkan nama kota yang ingin dicari.\n\nContoh: `/carikota madiun`', {
      reply_to_message_id: messageId,
      parse_mode: 'Markdown'
    })
  }

  try {
    const res = await fetch(`https://cloudku.us.kg/api/murotal/search/kota?q=${encodeURIComponent(keyword)}`)
    const json = await res.json()

    if (!json?.status || !json.result?.data?.length) {
      throw new Error('Kota tidak ditemukan.')
    }

    const result = json.result.data
    const buttons = result.map((k, i) => [{
      text: `${i + 1}. ${k.lokasi}`,
      callback_data: `sholat_${k.id}`
    }])

    await conn.sendMessage(chatId, `Hasil pencarian untuk *"${json.result.keyword}"*:\n\nPilih salah satu untuk lihat jadwal sholat:`, {
      reply_to_message_id: messageId,
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: buttons }
    })
  } catch (err) {
    console.error('❌ Error di carikota:', err)
    await conn.sendMessage(chatId, 'Gagal cari kota atau tidak ditemukan.', {
      reply_to_message_id: messageId
    })
  }
}

handler.command = ['carikota', 'searchkota']
handler.tags = ['islami']
handler.help = ['carikota <nama_kota>']
handler.private = false
handler.callback = /^sholat_/

export default handler
