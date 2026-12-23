import config from '../../settings.js'; 
import { createQris, checkStatus } from '../../lib/pakasir.js';
import { createUser, createServer } from '../../lib/pterodactyl.js';
import { saveTransaction } from '../../lib/database.js'; // Pakai .js di akhir!

let sessions = {};

const handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    if (args.length < 1) {
        return conn.sendMessage(chatId, 
            '⚠️ <b>Format Salah!</b>\n\n' +
            'Gunakan format: <code>/buypanel username</code>\n' +
            'Contoh: <code>/buypanel ziyu</code>', 
            { parse_mode: 'HTML' }
        );
    }

    const username = args[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    sessions[chatId] = { username, isCancelled: false };

    await conn.sendMessage(chatId, 
        `🛠 <b>PILIH JENIS SERVER</b>\n\n` +
        `👤 Username: <code>${username}</code>\n` +
        `Silakan pilih tipe server:`, 
        {
            parse_mode: 'HTML',
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: '🔒 Private Server', callback_data: 'buypanel_type_private' },
                        { text: '🌍 Public Server', callback_data: 'buypanel_type_public' }
                    ]
                ]
            }
        }
    );
};

handler.callback = async ({ conn, callback_query, m }) => {
    const chatId = m.chat.id;
    const data = callback_query.data;
    const session = sessions[chatId];

    if (!session) return;

    // 1. PILIH TIPE (PRIVATE/PUBLIC)
    if (data.startsWith('buypanel_type_')) {
        const type = data.replace('buypanel_type_', '');
        session.type = type;
        
        const priceList = config.prices.panel[type];
        const keyboard = [];
        let row = [];

        // LOOPING OTOMATIS 1GB - 10GB
        for (let i = 1; i <= 10; i++) {
            const key = `${i}gb`;
            if (priceList[key]) {
                row.push({
                    text: `📦 ${i}GB - Rp${priceList[key].toLocaleString('id-ID')}`,
                    callback_data: `buypanel_spec_${key}`
                });
            }
            if (row.length === 2) { keyboard.push(row); row = []; }
        }
        if (row.length > 0) keyboard.push(row);
        
        // TOMBOL UNLIMITED
        if (priceList['unlimited']) {
            keyboard.push([{ text: `🚀 Unlimited - Rp${priceList['unlimited'].toLocaleString('id-ID')}`, callback_data: 'buypanel_spec_unlimited' }]);
        }

        await conn.editMessageText(
            `📦 <b>PILIH SPESIFIKASI</b>\n` +
            `🏷 Tipe: <b>${type.toUpperCase()}</b>\n` +
            `👤 User: <code>${session.username}</code>`,
            {
                chat_id: chatId,
                message_id: m.message_id,
                parse_mode: 'HTML',
                reply_markup: { inline_keyboard: keyboard }
            }
        ).catch(() => {});
    }

    // 2. GENERATE QRIS
    if (data.startsWith('buypanel_spec_')) {
        const spec = data.replace('buypanel_spec_', '');
        const amount = config.prices.panel[session.type][spec];
        const orderId = `INV-${Date.now().toString().slice(-5)}`;

        session.spec = spec;
        session.amount = amount;
        session.orderId = orderId;

        try {
            await conn.editMessageText('⏳ <i>Menyiapkan QRIS...</i>', { chat_id: chatId, message_id: m.message_id, parse_mode: 'HTML' });
            const qris = await createQris(orderId, amount);
            
            await conn.deleteMessage(chatId, m.message_id).catch(() => {});
            const qrUrl = `https://quickchart.io/qr?size=400&text=${encodeURIComponent(qris.payment_number)}`;
            
            const msgQris = await conn.sendPhoto(chatId, qrUrl, {
                caption: `💳 <b>PEMBAYARAN ${session.type.toUpperCase()}</b>\n` +
                  `══════════════════\n` +
                  `📦 Item: <b>Panel ${spec.toUpperCase()}</b>\n` +
                  `💰 Total: <b>Rp ${amount.toLocaleString('id-ID')}</b>\n` +
                  `🆔 Order: <code>${orderId}</code>\n` +
                  `══════════════════`,
                parse_mode: 'HTML',
                reply_markup: { inline_keyboard: [[{ text: '❌ Batal', callback_data: 'buypanel_cancel' }]] }
            });

            const timer = setInterval(async () => {
                if (!sessions[chatId] || sessions[chatId].isCancelled) return clearInterval(timer);
                const status = await checkStatus(orderId, amount);
                if (status?.status === 'completed' || status?.status === 'paid') {
                    clearInterval(timer);
                    await conn.deleteMessage(chatId, msgQris.message_id).catch(() => {});
                    await processFinal(conn, chatId, sessions[chatId]);
                }
            }, 5000);

        } catch (error) {
            conn.sendMessage(chatId, '❌ Gagal membuat QRIS.');
        }
    }

    if (data === 'buypanel_cancel') {
        if (sessions[chatId]) sessions[chatId].isCancelled = true;
        await conn.deleteMessage(chatId, m.message_id).catch(() => {});
        delete sessions[chatId];
        await conn.sendMessage(chatId, '🗑 Pesanan dibatalkan.');
    }
};

async function processFinal(conn, chatId, session) {
    try {
        await conn.sendMessage(chatId, '✅ <b>Lunas!</b> Sedang membuat server...', { parse_mode: 'HTML' });
        
        const password = session.username + Math.floor(100 + Math.random() * 900);
        
        // --- LOGIKA RAM 1GB - 10GB & UNLIMITED ---
        let ram, disk, cpu;
        if (session.spec === 'unlimited') {
            ram = 0; disk = 0; cpu = 0; // 0 = Unlimited di Pterodactyl
        } else {
            const gbAmount = parseInt(session.spec); // Mengambil angka 1-10 dari '1gb', '2gb', dst
            ram = gbAmount * 1024;  // Konversi ke MB
            disk = gbAmount * 1024; // Disk sama dengan RAM (bisa kamu ubah)
            cpu = gbAmount * 100;   // 1GB = 100% CPU
        }
        
        // 1. CREATE USER & SERVER
        const user = await createUser(session.username, `${session.username}@store.com`, session.username, password, session.type);
        await createServer(`SERVER-${session.spec.toUpperCase()}`, "Auto Buy", user.id, { ram, disk, cpu }, session.type);

        // 2. KIRIM DETAIL KE USER
        const domain = config.pterodactyl[session.type].domain;
        await conn.sendMessage(chatId,
            `🎉 <b>PESANAN SELESAI!</b>\n` +
            `══════════════════\n` +
            `🏷 Tipe: <b>${session.type.toUpperCase()}</b>\n` +
            `📦 Spek: <b>${session.spec.toUpperCase()}</b>\n` +
            `🖥 URL: ${domain}\n` +
            `👤 User: <code>${session.username}</code>\n` +
            `🔑 Pass: <code>${password}</code>\n` +
            `══════════════════`,
            { parse_mode: 'HTML' }
        );

        // 3. NOTIFIKASI CHANNEL
        if (config.channelId) {
            const textLog = `📢 <b>NEW TRANSACTION DONE!</b>\n` +
                `══════════════════\n` +
                `👤 Buyer ID: <code>${chatId}</code>\n` +
                `📦 Item: <b>Panel ${session.spec.toUpperCase()} (${session.type.toUpperCase()})</b>\n` +
                `💰 Nominal: <b>Rp${session.amount.toLocaleString('id-ID')}</b>\n` +
                `🆔 Order ID: <code>${session.orderId}</code>\n` +
                `══════════════════`;
            await conn.sendMessage(config.channelId, textLog, { parse_mode: 'HTML' }).catch(() => {});
        }

        saveTransaction({ userId: chatId, ...session, status: 'completed' });
        delete sessions[chatId];

    } catch (error) {
        await conn.sendMessage(chatId, `❌ <b>ERROR:</b> ${error.message}`, { parse_mode: 'HTML' });
    }
}

handler.command = ['buypanel'];
handler.help = ['buypanel'];
handler.tags = ['store'];

export default handler;
