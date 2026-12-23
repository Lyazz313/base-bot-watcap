import config from '../../settings.js'
import { createAdminPanel } from '../../lib/adp.js'

const handler = async ({ conn, m, args }) => {
    if (String(m.from.id) !== String(config.ownerId)) {
        return conn.sendMessage(m.chat.id, '⛔ Perintah ini khusus owner', {
            reply_to_message_id: m.message_id
        })
    }

    if (!args[0]) {
        return conn.sendMessage(m.chat.id, '⚠️ Format: /cadmin username', {
            reply_to_message_id: m.message_id
        })
    }

    const username = args[0].toLowerCase().replace(/[^a-z0-9]/g, '')
    const msgWait = await conn.sendMessage(m.chat.id, '⏳ Sedang memproses Admin Panel...')

    try {
        const res = await createAdminPanel(username)

        await conn.deleteMessage(m.chat.id, msgWait.message_id).catch(() => {})

        if (!res.success) {
            return conn.sendMessage(m.chat.id, `❌ Gagal: ${res.message}`)
        }

        const { user, password, domain } = res

        const message =
            `*Data Admin Panel 🌐*\n\n` +
            `- *Username:* \`${user.username}\`\n` +
            `- *Password:* \`${password}\`\n` +
            `- *Login:* ${domain}\n\n` +
            `*Informasi Account 📢*\n` +
            `- *ID User:* ${user.id}\n` +
            `- *Nama:* ${user.first_name}\n\n` +
            `*S & K ⚠️*\n` +
            `• Jangan maling SC\n` +
            `• Buat panel seperlunya\n` +
            `• Garansi aktif 10 hari`

        await conn.sendMessage(m.chat.id, message, { parse_mode: 'Markdown' })

    } catch (error) {
        console.error(error)
        await conn.sendMessage(m.chat.id, '❌ Terjadi kesalahan sistem saat membuat admin')
    }
}

handler.command = ['cadmin', 'cadp']
handler.help = ['cadmin <username>']
handler.tags = ['owner']

export default handler