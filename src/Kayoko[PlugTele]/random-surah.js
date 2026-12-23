import fetch from 'node-fetch'

const handler = async ({ conn, m }) => {
  const chatId = m.chat.id
  const messageId = m.message_id

  try {
    const res = await fetch('https://cloudku.us.kg/api/murotal/random/surah')
    const data = await res.json()

    if (!data?.status || !data?.result?.audio_url) throw new Error('Gagal ambil murotal.')

    const surah = data.result

    const caption = `
📖 *Surah Acak*

• 📜 *Surat:* ${surah.name_long} (${surah.name_id})
• 🔢 *Nomor:* ${surah.number}
• 🕋 *Golongan:* ${surah.revelation_id} (${surah.revelation_en})
• 🧩 *Jumlah Ayat:* ${surah.number_of_verses}
• 💠 *Arti:* ${surah.translation_id}
• 📝 *Tafsir Singkat:*
${surah.tafsir}

_Dibacakan oleh Mishary Rashid Alafasy_

📥 *Audio:* Terkirim di bawah
`.trim()

    await conn.sendMessage(chatId, caption, {
      parse_mode: 'Markdown',
      reply_to_message_id: messageId
    })

    await conn.sendAudio(chatId, surah.audio_url, {
      mimetype: 'audio/mpeg',
      filename: `${surah.name_id}.mp3`,
      ptt: false,
      reply_to_message_id: messageId
    })
  } catch (err) {
    console.error(err)
    await conn.sendMessage(chatId, '❌ Gagal mengambil murotal.', {
      reply_to_message_id: messageId
    })
  }
}

handler.command = ['surahacak', 'randomsurah']
handler.help = ['murotal']
handler.tags = ['islami']

export default handler
