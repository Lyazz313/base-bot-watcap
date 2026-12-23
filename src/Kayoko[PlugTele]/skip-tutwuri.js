import fetch from 'node-fetch'

const handler = async ({ conn, m, text }) => {
  const chatId = m.chat.id
  const messageId = m.message_id
  const url = text?.trim()

  if (!url) {
    return conn.sendMessage(chatId, '🔗 Masukkan link Tutwuri yang mau di-skip.\nContoh:\n/skiplink https://tutwuri.link/xxxx', {
      reply_to_message_id: messageId
    })
  }

  try {
    const apiUrl = `https://fgsi.koyeb.app/api/tools/skip/tutwuri?apikey=fgsiapi-fe6f74b-6d&url=${encodeURIComponent(url)}`
    const res = await fetch(apiUrl)
    const json = await res.json()

    const result = json?.data?.linkGo
    if (!result) throw new Error('Gagal mengambil link.')

    return conn.sendMessage(chatId, `✅ Link berhasil di-skip:\n${result}`, {
      reply_to_message_id: messageId
    })

  } catch (e) {
    console.error('❌ skiplink error:', e)
    return conn.sendMessage(chatId, `❌ Gagal proses link: ${e.message}`, {
      reply_to_message_id: messageId
    })
  }
}

handler.command = ['skiplink']
handler.tags = ['tools']
handler.help = ['skiplink <url>']
handler.private = false

export default handler
