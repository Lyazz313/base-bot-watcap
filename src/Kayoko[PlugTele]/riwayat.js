import { getTransactions } from '../../lib/database.js'

const handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id
    const userId = m.from.id

    let rawTransactions = getTransactions(userId)
    let transactions = []

    if (Array.isArray(rawTransactions)) {
        transactions = rawTransactions
    } else if (rawTransactions && typeof rawTransactions === 'object') {
        transactions = [rawTransactions]
    }

    if (transactions.length === 0 || !transactions[0] || Object.keys(transactions[0]).length === 0) {
        return conn.sendMessage(chatId, '📭 <b>Belum ada riwayat transaksi</b>', {
            parse_mode: 'HTML',
            reply_to_message_id: m.message_id
        })
    }

    let message = '📋 <b>RIWAYAT TRANSAKSI ANDA</b>\n'
    message += '━━━━━━━━━━━━━━━━━━━━━━━━━\n\n'

    transactions.forEach((trans, index) => {
        if (!trans || !trans.date) return
        
        const date = new Date(trans.date).toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'medium',
            timeStyle: 'short'
        })

        let statusEmoji = '⏳'
        const statusStr = String(trans.status || '').toLowerCase()
        if (statusStr === 'success' || statusStr === 'berhasil') {
            statusEmoji = '✅'
        } else if (statusStr === 'failed' || statusStr === 'gagal') {
            statusEmoji = '❌'
        }

        message +=
            `<b>🔹 Transaksi #${index + 1}</b>\n` +
            `│ 📦 <b>Produk:</b> Panel ${String(trans.spec || '-').toUpperCase()}\n` +
            `│ 👤 <b>User Panel:</b> <code>${trans.panelUsername || '-'}</code>\n` +
            `│ 💰 <b>Harga:</b> Rp${Number(trans.amount || 0).toLocaleString('id-ID')}\n` +
            `│ 📅 <b>Tanggal:</b> ${date} WIB\n` +
            `│ 🆔 <b>Order ID:</b> <code>${trans.orderId || '-'}</code>\n` +
            `│ 📊 <b>Status:</b> ${statusEmoji} <b>${String(trans.status || 'PENDING').toUpperCase()}</b>\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`
    })

    await conn.sendMessage(chatId, message.trim(), {
        parse_mode: 'HTML',
        reply_to_message_id: m.message_id
    })
}

handler.command = ['riwayat', 'riwayatorder']
handler.help = ['riwayat']
handler.tags = ['store']

export default handler