import { showLoading } from '../../lib/uiSystem.js'
import config from '../../settings.js'
import { saveTransaction } from '../../lib/database.js'
import { createQris, checkStatus } from '../../lib/pakasir.js'
import { createAdminPanel } from '../../lib/adp.js'

const handler = async ({ conn, m, args }) => {
    if (!args[0]) {
        return conn.sendMessage(m.chat.id,
            '⚠️ <b>Format Salah!</b>\n\n' +
            'Gunakan format: <code>/buyadp username</code>\n' +
            'Contoh: <code>/buyadp ziyu</code>',
            { parse_mode: 'HTML', reply_to_message_id: m.message_id }
        )
    }

    const username = args[0].toLowerCase().replace(/[^a-z0-9]/g, '')
    const amount = config.prices.adp
    const orderId = `ADP-PUB-${Date.now().toString().slice(-5)}`
    const expiredAt = new Date(Date.now() + config.pakasir.expired * 60000)

    try {
        const qris = await createQris(orderId, amount)

        const msgQris = await conn.sendPhoto(m.chat.id,
            `https://quickchart.io/qr?size=400&text=${encodeURIComponent(qris.payment_number)}`,
            {
                caption:
                    `👑 <b>PEMBELIAN ADMIN PANEL (PUBLIC)</b>\n` +
                    `══════════════════\n` +
                    `👤 Username: <code>${username}</code>\n` +
                    `💰 Total: <b>Rp ${amount.toLocaleString('id-ID')}</b>\n` +
                    `🆔 Order ID: <code>${orderId}</code>\n` +
                    `⏳ Expired: ${expiredAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB\n` +
                    `══════════════════`,
                parse_mode: 'HTML',
                reply_markup: {
                    inline_keyboard: [[{ text: '❌ Batalkan Pesanan', callback_data: `cancel_adp_${orderId}` }]]
                }
            }
        )

        // Simpan state order di global sementara
        if (!global.adpOrders) global.adpOrders = {}
        global.adpOrders[orderId] = {
            chatId: m.chat.id,
            userId: m.from.id,
            username,
            amount,
            orderId,
            expiredAt,
            msgId: msgQris.message_id,
            isCancelled: false
        }

        // Cek pembayaran tiap 5 detik
        const timer = setInterval(async () => {
            const order = global.adpOrders?.[orderId]
            if (!order || order.isCancelled || new Date() > order.expiredAt) {
                clearInterval(timer)
                delete global.adpOrders?.[orderId]
                return
            }
            const status = await checkStatus(orderId, amount)
            if (status?.status === 'completed' || status?.status === 'paid') {
                clearInterval(timer)
                await conn.deleteMessage(order.chatId, order.msgId).catch(() => {})
                await processAdpCreation(conn, order)
                delete global.adpOrders[orderId]
            }
        }, 5000)

    } catch (error) {
        conn.sendMessage(m.chat.id, '❌ Gagal membuat tagihan.', { reply_to_message_id: m.message_id })
    }
}

handler.callback = async ({ conn, callback_query }) => {
    const { id, data, message } = callback_query
    if (!data.startsWith('cancel_adp_')) return

    const orderId = data.replace('cancel_adp_', '')
    if (global.adpOrders?.[orderId]) {
        global.adpOrders[orderId].isCancelled = true
        delete global.adpOrders[orderId]
    }

    await conn.deleteMessage(message.chat.id, message.message_id).catch(() => {})
    await conn.sendMessage(message.chat.id, '🗑 <b>Pesanan Dibatalkan.</b>', { parse_mode: 'HTML' })
    await conn.answerCallbackQuery(id).catch(() => {})
}

async function processAdpCreation(conn, order) {
    const { chatId, userId, username, orderId, amount } = order
    try {
        const msg = await conn.sendMessage(chatId,
            '✅ <b>Pembayaran Diterima!</b>\nSedang membuat akun Admin Panel Public...',
            { parse_mode: 'HTML' }
        )

        const result = await createAdminPanel(username)
        if (!result.success) throw new Error(result.message)

        await conn.deleteMessage(chatId, msg.message_id).catch(() => {})

        await conn.sendMessage(chatId,
            `👑 <b>ADMIN PANEL PUBLIC READY!</b>\n` +
            `══════════════════\n` +
            `🖥 URL: ${result.domain}\n` +
            `👤 Username: <code>${result.user.username}</code>\n` +
            `🔑 Password: <tg-spoiler>${result.password}</tg-spoiler>\n` +
            `══════════════════\n` +
            `⚡ Status: <b>Active (Full Admin)</b>`,
            { parse_mode: 'HTML' }
        )

        saveTransaction({ userId, orderId, amount, type: 'admin_panel_public', status: 'completed' })

    } catch (error) {
        conn.sendMessage(chatId, `❌ <b>ERROR:</b> ${error.message}`, { parse_mode: 'HTML' })
    }
}

handler.command = ['buyadp']
handler.help = ['buyadp <username>']
handler.tags = ['store']

export default handler