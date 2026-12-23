import fs from 'fs'
import path from 'path'
import config from '../../settings.js'

// Lokasi database user
const USER_DB = path.join(process.cwd(), 'database', 'user.json')

const loadUsers = () => {
    try {
        if (fs.existsSync(USER_DB)) {
            const data = JSON.parse(fs.readFileSync(USER_DB, 'utf8'))
            // Pastikan data berbentuk object/array
            return Array.isArray(data) ? data : Object.keys(data) 
        }
    } catch (e) {
        console.error("Error load users:", e.message)
    }
    return []
}

const handler = async ({ conn, m }) => {
    const chatId = m.chat.id
    const userId = String(m.from.id)
    const OWNER_ID = String(config.ownerId)

    // 1. Cek Owner
    if (userId !== OWNER_ID) {
        return conn.sendMessage(chatId, '⛔ <b>Perintah ini khusus owner!</b>', { parse_mode: 'HTML' })
    }

    // 2. Cek Reply
    const reply = m.reply_to_message
    if (!reply) {
        return conn.sendMessage(chatId, '❌ <b>Gagal:</b> Silakan reply pesan (teks/foto/video) yang ingin di-broadcast.', { parse_mode: 'HTML' })
    }

    const users = loadUsers()
    if (users.length === 0) {
        return conn.sendMessage(chatId, '⚠️ <b>Database user kosong.</b> Tidak ada target broadcast.', { parse_mode: 'HTML' })
    }

    const msgInfo = await conn.sendMessage(chatId, `🚀 <b>Broadcast dimulai...</b>\n\nTarget: <code>${users.length}</code> user + Channel`, { parse_mode: 'HTML' })

    const keyboard = {
        inline_keyboard: [
            [{ text: '🛒 Order Now', url: `https://t.me/${(await conn.getMe()).username}?start` }]
        ]
    }

    let ok = 0
    let fail = 0

    // Fungsi Pengirim Universal
    const sendTo = async (targetId) => {
        if (reply.photo) {
            const fileId = reply.photo[reply.photo.length - 1].file_id
            return conn.sendPhoto(targetId, fileId, { caption: reply.caption || '', reply_markup: keyboard, parse_mode: 'HTML' })
        } else if (reply.video) {
            return conn.sendVideo(targetId, reply.video.file_id, { caption: reply.caption || '', reply_markup: keyboard, parse_mode: 'HTML' })
        } else if (reply.text) {
            return conn.sendMessage(targetId, reply.text, { reply_markup: keyboard, parse_mode: 'HTML' })
        } else {
            return conn.sendMessage(targetId, reply.caption || 'Broadcast Message', { reply_markup: keyboard, parse_mode: 'HTML' })
        }
    }

    // Loop Kirim ke User
    for (let i = 0; i < users.length; i++) {
        const target = users[i]
        try {
            await sendTo(target)
            ok++
        } catch (e) {
            fail++
        }

        // Update progress setiap 5 user agar tidak kena limit edit message
        if (i % 5 === 0 || i === users.length - 1) {
            const progress = Math.round(((i + 1) / users.length) * 100)
            await conn.editMessageText(
                `📡 <b>Broadcast sedang berjalan...</b>\n\n✅ Berhasil: <code>${ok}</code>\n❌ Gagal: <code>${fail}</code>\n📊 Progress: <code>${progress}%</code>`,
                { chat_id: chatId, message_id: msgInfo.message_id, parse_mode: 'HTML' }
            ).catch(() => {})
        }

        // Delay 350ms per user agar aman dari ban
        await new Promise(r => setTimeout(r, 350))
    }

    // Kirim ke Channel
    if (config.channelId) {
        try {
            await sendTo(config.channelId)
        } catch (e) {
            console.log('Gagal broadcast ke channel:', e.message)
        }
    }

    await conn.editMessageText(
        `✅ <b>Broadcast Selesai!</b>\n\n` +
        `Total Target: <code>${users.length}</code>\n` +
        `Berhasil: <code>${ok}</code>\n` +
        `Gagal: <code>${fail}</code>\n\n` +
        `📢 Channel Notif: <b>Selesai</b>`,
        { chat_id: chatId, message_id: msgInfo.message_id, parse_mode: 'HTML' }
    )
}

handler.command = ['broadcast', 'bc']
export default handler
