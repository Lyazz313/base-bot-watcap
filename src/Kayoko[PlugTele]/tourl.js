import fetch from 'node-fetch'
import fs from 'fs/promises'
import path from 'path'
import FormData from 'form-data'

const handler = async ({ conn, m }) => {
  const q = m.reply_to_message || m.quoted
  const chatId = m.chat.id || m.chat
  const messageId = m.message_id || m.id

  if (!q || !(q.document || q.photo || q.video || q.audio)) {
    return await conn.sendMessage(chatId, '⚠️ Balas file (photo/video/document/audio) dengan perintah /tourl', {
      reply_to_message_id: messageId
    })
  }

  // Kirim pesan loading
  await conn.sendMessage(chatId, '⏳ Loading...', {
    reply_to_message_id: messageId
  })

  try {
    let fileId, fileName = 'file', mime = 'application/octet-stream'

    if (q.document) {
      fileId = q.document.file_id
      fileName = q.document.file_name || 'document'
      mime = q.document.mime_type || mime
    } else if (q.photo) {
      const photoList = q.photo
      fileId = photoList[photoList.length - 1].file_id
      fileName = 'photo.jpg'
      mime = 'image/jpeg'
    } else if (q.video) {
      fileId = q.video.file_id
      fileName = q.video.file_name || 'video.mp4'
      mime = q.video.mime_type || 'video/mp4'
    } else if (q.audio) {
      fileId = q.audio.file_id
      fileName = q.audio.file_name || 'audio.mp3'
      mime = q.audio.mime_type || 'audio/mpeg'
    }

    const fileLink = await conn.getFileLink(fileId)
    const fileBuffer = await fetch(fileLink).then(res => res.buffer())

    const filename = `upload_${Date.now()}_${fileName}`
    const tempPath = `/tmp/${filename}`
    await fs.writeFile(tempPath, fileBuffer)

    const form = new FormData()
    form.append('file', await fs.readFile(tempPath), filename)

    const uploadRes = await fetch('https://cloudkuimages.guru/upload.php', {
      method: 'POST',
      body: form
    })
    const uploadJson = await uploadRes.json()

    if (!uploadJson?.status || !uploadJson?.data?.url) throw new Error('Gagal upload ke cloudkuimages.guru')

    const url = uploadJson.data.url
    await conn.sendMessage(chatId, `✅ *Berhasil upload!*\n${url}`, {
      reply_to_message_id: messageId,
      parse_mode: 'Markdown'
    })

    await fs.unlink(tempPath)

  } catch (err) {
    await conn.sendMessage(chatId, `❌ Gagal upload:\n${err.message}`, {
      reply_to_message_id: messageId
    })
  } finally {
    // Kirim pesan selesai
    await conn.sendMessage(chatId, '✅ Selesai!', {
      reply_to_message_id: messageId
    })
  }
}

handler.command = ['tourl']
handler.help = ['tourl (balas file)']
handler.tags = ['tools']
handler.private = false

export default handler