import fetch from 'node-fetch'

const handler = async ({ conn, m, args }) => {
    const text = args.join(' ')
    const chatId = m.chat.id

    if (!text) {
        return conn.sendMessage(chatId, 'Masukan judul lagu!\n\nContoh: /play rewrite the stars', {
            reply_to_message_id: m.message_id
        })
    }

    await conn.sendMessage(chatId, '🎵 Sedang mencari lagu...', {
        reply_to_message_id: m.message_id
    })

    try {
        const res = await fetch(`https://api-faa.my.id/faa/ytplay?query=${encodeURIComponent(text)}`)
        const json = await res.json()

        if (!json.status) {
            return conn.sendMessage(chatId, '❌ Lagu tidak ditemukan.')
        }

        const { title, url, thumbnail } = json.result

        // Kirim thumbnail dulu sebagai info
        await conn.sendPhoto(chatId, thumbnail, {
            caption:
                `🎵 *${title}*\n\n` +
                `⬇️ Sedang mengunduh audio...`,
            parse_mode: 'Markdown'
        })

        // Kirim audio
        await conn.sendAudio(chatId, url, {
            title: title,
            performer: 'YouTube Play',
            reply_to_message_id: m.message_id
        })

    } catch (e) {
        console.error('[play error]', e)
        conn.sendMessage(chatId, '❌ Terjadi kesalahan saat mengambil lagu.')
    }
}

handler.command = ['play']
handler.help = ['play <judul>']
handler.tags = ['downloader']

export default handler