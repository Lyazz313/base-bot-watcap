import config from '../../settings.js'
import { createUser, createServer } from '../../lib/pterodactyl.js'

if (!global.claimPvSessions) global.claimPvSessions = {}

const handler = async ({ conn, m, args }) => {
    const keyboard = []
    let row = []

    for (let i = 1; i <= 10; i++) {
        row.push({ text: `💎 ${i}GB`, callback_data: `clpv_ram_${i}gb` })
        if (row.length === 2) { keyboard.push(row); row = [] }
    }
    if (row.length > 0) keyboard.push(row)
    keyboard.push([{ text: '🚀 Unlimited Private', callback_data: 'clpv_ram_unlimited' }])

    return conn.sendMessage(m.chat.id,
        '🛠 <b>KLAIM GARANSI (PRIVATE)</b>\n\n' +
        'Silakan pilih RAM panel <b>PRIVATE</b> yang ingin Anda klaim:',
        {
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: keyboard },
            reply_to_message_id: m.message_id
        }
    )
}

handler.onPhoto = async ({ conn, m }) => {
    const userId = m.from.id
    const session = global.claimPvSessions[userId]
    if (!session?.spec) return

    const spec = session.spec
    const photoId = m.photo[m.photo.length - 1].file_id
    const caption = m.caption || 'Tanpa alasan.'
    const user = m.from

    try {
        await conn.sendPhoto(config.ownerId, photoId, {
            caption:
                `📑 <b>KLAIM PRIVATE BARU</b>\n` +
                `═══════════════════\n` +
                `👤 <b>User:</b> ${user.first_name}\n` +
                `🆔 <b>ID:</b> <code>${user.id}</code>\n` +
                `📦 <b>Klaim RAM:</b> ${spec.toUpperCase()}\n` +
                `🔒 <b>Type:</b> PRIVATE PANEL\n` +
                `⚠️ <b>Alasan:</b> ${caption}\n` +
                `═══════════════════`,
            parse_mode: 'HTML',
            reply_markup: {
                inline_keyboard: [[
                    { text: '✅ ACC PRIVATE', callback_data: `owpv_acc_${user.id}_${spec}` },
                    { text: '❌ Tolak',       callback_data: `owpv_rej_${user.id}` }
                ]]
            }
        })

        delete global.claimPvSessions[userId]
        await conn.sendMessage(m.chat.id,
            '✅ <b>Laporan Private Terkirim!</b>\nMohon tunggu owner memverifikasi.',
            { parse_mode: 'HTML' }
        )
    } catch (e) {
        conn.sendMessage(m.chat.id, '❌ Gagal mengirim klaim.')
    }
}

handler.callback = async ({ conn, callback_query }) => {
    const { id, data, from, message } = callback_query
    const chatId = message.chat.id
    const messageId = message.message_id

    // Pilih RAM
    if (data.startsWith('clpv_ram_')) {
        const spec = data.replace('clpv_ram_', '')
        global.claimPvSessions[from.id] = { spec }

        await conn.answerCallbackQuery(id).catch(() => {})
        return conn.editMessageText(
            `✅ <b>RAM Private Terpilih: ${spec.toUpperCase()}</b>\n\n` +
            `Silakan kirimkan <b>Foto Bukti Pembayaran</b> sekarang.\n` +
            `<i>Wajib sertakan alasan pada caption foto!</i>`,
            {
                chat_id: chatId,
                message_id: messageId,
                parse_mode: 'HTML'
            }
        ).catch(() => {})
    }

    // Owner ACC
    if (data.startsWith('owpv_acc_')) {
        if (from.id.toString() !== config.ownerId.toString()) {
            return conn.answerCallbackQuery(id, { text: 'Akses Ditolak!', show_alert: true })
        }

        const parts = data.replace('owpv_acc_', '').split('_')
        const targetId = parts[0]
        const spec = parts[1]

        await conn.answerCallbackQuery(id, { text: 'Memproses Panel Private...' }).catch(() => {})
        await conn.editMessageCaption(
            `⏳ <b>Sedang membuat panel PRIVATE ${spec.toUpperCase()}...</b>`,
            { chat_id: chatId, message_id: messageId, parse_mode: 'HTML' }
        ).catch(() => {})

        try {
            const preset = {
                '1gb':       [1024,  1024,  50],
                '2gb':       [2048,  2048,  100],
                '3gb':       [3072,  3072,  150],
                '4gb':       [4096,  4096,  200],
                '5gb':       [5120,  5120,  250],
                '6gb':       [6144,  6144,  300],
                '7gb':       [7168,  7168,  350],
                '8gb':       [8192,  8192,  400],
                '9gb':       [9216,  9216,  450],
                '10gb':      [10240, 10240, 500],
                'unlimited': [0, 0, 0]
            }
            const [ram, disk, cpu] = preset[spec] || [1024, 1024, 50]

            const username = `pv${Math.floor(1000 + Math.random() * 8999)}`
            const password = Math.random().toString(36).slice(-8)
            const email = `${username}@private-garansi.com`

            const userPtero = await createUser(username, email, username, password, 'private')
            await createServer(`PVT-${spec.toUpperCase()}`, 'Garansi Private', userPtero.id, { ram, disk, cpu }, 'private')

            await conn.sendMessage(targetId,
                `🎉 <b>KLAIM PANEL PRIVATE BERHASIL</b>\n` +
                `══════════════════\n` +
                `Halo, klaim <b>Private Panel</b> Anda disetujui.\n\n` +
                `👤 Username: <code>${username}</code>\n` +
                `🔑 Password: <tg-spoiler>${password}</tg-spoiler>\n\n` +
                `<i>Silakan login ke panel private Anda.</i>`,
                {
                    parse_mode: 'HTML',
                    reply_markup: {
                        inline_keyboard: [[{ text: '🔗 Login Private', url: config.pterodactyl.private.domain }]]
                    }
                }
            )

            if (config.channelId) {
                await conn.sendMessage(config.channelId,
                    `📑 <b>LOG GARANSI PANEL PRIVATE</b>\n` +
                    `═══════════════════\n` +
                    `👤 <b>User:</b> <a href="tg://user?id=${targetId}">Link User</a>\n` +
                    `📦 <b>Spek:</b> Private ${spec.toUpperCase()}\n` +
                    `✅ <b>Status:</b> Sukses Terkirim\n` +
                    `═══════════════════`,
                    { parse_mode: 'HTML' }
                ).catch(() => {})
            }

            await conn.editMessageCaption(
                `✅ <b>BERHASIL!</b>\nPanel Private ${spec.toUpperCase()} terkirim.`,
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
    if (data.startsWith('owpv_rej_')) {
        if (from.id.toString() !== config.ownerId.toString()) return
        const targetId = data.replace('owpv_rej_', '')
        await conn.sendMessage(targetId, '❌ <b>KLAIM PANEL PRIVATE DITOLAK</b>', { parse_mode: 'HTML' })
        await conn.editMessageCaption(
            '❌ <b>Klaim Private ditolak.</b>',
            { chat_id: chatId, message_id: messageId, parse_mode: 'HTML' }
        ).catch(() => {})
        await conn.answerCallbackQuery(id).catch(() => {})
    }
}

handler.command = ['claimpv']
handler.help = ['claimpv']
handler.tags = ['store']

export default handler