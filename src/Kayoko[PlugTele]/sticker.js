import fs from 'fs'
import os from 'os'
import path from 'path'
import fetch from 'node-fetch'

const handler = async ({ conn, m }) => {
const chatId = m.chat.id

try {
    let fileId = null

    // reply foto
    if (m.reply_to_message?.photo) {
        const photos = m.reply_to_message.photo
        fileId = photos[photos.length - 1].file_id
    }

    // kirim foto + caption /s
    else if (m.photo) {
        fileId = m.photo[m.photo.length - 1].file_id
    }

    if (!fileId) {
        return conn.sendMessage(
            chatId,
            'Reply gambar atau kirim gambar dengan caption /s'
        )
    }

    await conn.sendMessage(
        chatId,
        '⏳ Membuat sticker...'
    )

    const file = await conn.getFile(fileId)

    const fileUrl =
        `https://api.telegram.org/file/bot${global.telegramBotToken}/${file.file_path}`

    const res = await fetch(fileUrl)
    const buffer = Buffer.from(await res.arrayBuffer())

    const tempFile = path.join(
        os.tmpdir(),
        `sticker_${Date.now()}.webp`
    )

    fs.writeFileSync(tempFile, buffer)

    await conn.sendSticker(
        chatId,
        tempFile,
        {
            reply_to_message_id: m.message_id
        }
    )

    fs.unlinkSync(tempFile)

} catch (e) {
    console.error(e)

    conn.sendMessage(
        chatId,
        '❌ Gagal membuat sticker.'
    )
}

}

handler.command = ['s', 'sticker', 'stiker']
handler.help = ['s', 'sticker', 'stiker'].map(cmd => `${cmd} (reply foto)`)
handler.tags = ['sticker']

export default handler
