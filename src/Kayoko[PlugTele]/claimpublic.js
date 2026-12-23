import config from '../../settings.js'
import { createUser, createServer } from '../../lib/pterodactyl.js'

// Simpan state klaim sementara
if (!global.claimSessions) global.claimSessions = {}

const handler = async ({ conn, m, args }) => {
    const userId = m.from.id
    const keyboard = []
    let row = []

    for (let i = 1; i <= 8; i++) {
        row.push({ text: `📦 ${i}GB`, callback_data: `cl_ram_${i}gb` })
        if (row.length === 2) { keyboard.push(row); row = [] }
    }
    if (row.length > 0) keyboard.push(row)
    keyboard.push([{ text: '🚀 Unlimited Public', callback_data: 'cl_ram_unlimited' }])

    return conn.sendMessage(m.chat.id,
        '🛠 <b>KLAIM GARANSI (PUBLIC)</b>\n\nPilih RAM panel <b>PUBLIC</b>:',
        {
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: keyboard },
            reply_to_message_id: m.message_id
        }
    )
}

// Handle foto bukti klaim — dipanggil dari kayoko_telegram.js pada event 'photo'
handler.onPhoto = async ({ conn, m }) => {
    const userId = m.from.id
    const session = global.claimSessions[userId]
    if (!session?.spec) return // bukan user yang lagi klaim, abaikan

    const spec = session.spec
    const photoId = m.photo[m.photo.length - 1].file_id
    const user = m.from

    try {
        await conn.sendPhoto(config.ownerId,
            photoId,
            {
                caption:
                    `📑 <b>KLAIM PUBLIC BARU</b>\n` +
                    `👤 User: ${user.first_name}\n` +
                    `🆔 ID: <code>${user.id}</code>\n` +
                    `📦 RAM: ${spec.toUpperCase()}\n` +
                    `🌍 Type: PUBLIC\n` +
                    `⚠️ Alasan: ${m.caption || '-'}`,
                parse_mode: 'HTML',
                reply_markup: {
                    inline_keyboard: [[
                        { text: '✅ ACC PUBLIC', callback_data: `ow_acc_${user.id}_${spec}` },
                        { text: '❌ Tolak',      callback_data: `ow_rej_${user.id}` }
                    ]]
                }
            }
        )
        delete global.claimSessions[userId]
        await conn.sendMessage(m.chat.id, '✅ <b>Laporan Public Terkirim!</b>', { parse_mode: 'HTML' })
    } catch (e) {
        conn.sendMessage(m.chat.id, '❌ Gagal kirim klaim.')
    }
}

handler.callback = async ({ conn, callback_query }) => {
    const { id, data, from, message } = callback_query
    const chatId = message.chat.id
    const messageId = message.message_id

    // Pilih RAM
    if (data.startsWith('cl_ram_')) {
        const spec = data.replace('cl_ram_', '')
        global.claimSessions[from.id] = { spec }

        await conn.answerCallbackQuery(id).catch(() => {})
        return conn.editMessageText(
            `✅ <b>RAM Public Terpilih: ${spec.toUpperCase()}</b>\n\nKirim <b>Foto Bukti</b> + Alasan di caption!`,
            {
                chat_id: chatId,
                message_id: messageId,
                parse_mode: 'HTML'
            }
        ).catch(() => {})
    }

    // Owner ACC
    if (data.startsWith('ow_acc_')) {
        if (from.id.toString() !== config.ownerId.toString()) {
            return conn.answerCallbackQuery(id, { text: 'Akses Ditolak!', show_alert: true })
        }

        const parts = data.replace('ow_acc_', '').split('_')
        const targetId = parts[0]
        const spec = parts[1]

        await conn.answerCallbackQuery(id, { text: 'Memproses...' }).catch(() => {})
        await conn.editMessageCaption(
            `⏳ <b>Sedang membuat panel PUBLIC ${spec.toUpperCase()}...</b>`,
            { chat_id: chatId, message_id: messageId, parse_mode: 'HTML' }
        ).catch(() => {})

        try {
            const preset = {
                '1gb': [1024, 2048, 40],
                '2gb': [2048, 4096, 60],
                '3gb': [3072, 6144, 80],
                '4gb': [4096, 8192, 100],
                '5gb': [5120, 10240, 120],
                '6gb': [6144, 12288, 140],
                '7gb': [7168, 14336, 160],
                '8gb': [8192, 16384, 180],
                'unlimited': [0, 0, 0]
            }
            const [ram, disk, cpu] = preset[spec] || [1024, 2048, 40]

            const username = `pub${Math.floor(1000 + Math.random() * 8999)}`
            const password = `pwd${Math.floor(1000 + Math.random() * 8999)}`

            const userPtero = await createUser(username, `${username}@public.com`, username, password, 'public')
            await createServer(`PUB-${spec.toUpperCase()}`, 'Garansi Public', userPtero.id, { ram, disk, cpu }, 'public')

            const domainPub = config.pterodactyl.public.domain

            await conn.sendMessage(targetId,
                `🎉 <b>CLAIM PUBLIC BERHASIL!</b>\n\n` +
                `👤 User: <code>${username}</code>\n` +
                `🔑 Pass: <code>${password}</code>\n` +
                `🌐 Login: ${domainPub}`,
                {
                    parse_mode: 'HTML',
                    reply_markup: {
                        inline_keyboard: [[{ text: '🔗 LOGIN PUBLIC', url: domainPub }]]
                    }
                }
            )

            await conn.editMessageCaption(
                `✅ <b>BERHASIL!</b>\nPanel Public ${spec.toUpperCase()} terkirim.`,
                { chat_id: chatId, message_id: messageId, parse_mode: 'HTML' }
            ).catch(() => {})

        } catch (err) {
            await conn.editMessageCaption(
                `❌ <b>GAGAL:</b> ${err.message}`,
                { chat_id: chatId, message_id: messageId, parse_mode: 'HTML' }
            ).catch(() => {})
        }
    }

    // Owner TOLAK
    if (data.startsWith('ow_rej_')) {
        const targetId = data.replace('ow_rej_', '')
        await conn.sendMessage(targetId, '❌ <b>KLAIM PUBLIC DITOLAK</b>', { parse_mode: 'HTML' })
        await conn.editMessageCaption(
            '❌ Klaim ditolak.',
            { chat_id: chatId, message_id: messageId, parse_mode: 'HTML' }
        ).catch(() => {})
        await conn.answerCallbackQuery(id).catch(() => {})
    }
}

handler.command = ['claimpb']
handler.help = ['claimpb']
handler.tags = ['store']

export default handler