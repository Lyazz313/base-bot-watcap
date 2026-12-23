import config from '../../settings.js'; 
import { createQris, checkStatus } from '../../lib/pakasir.js';
import fs from 'fs/promises';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'database/am_stock.json');
let sessions = {};

async function getDB() {
    try {
        const data = await fs.readFile(DB_PATH, 'utf-8');
        return JSON.parse(data);
    } catch {
        return { stock: [] };
    }
}

async function saveDB(data) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

const handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    const userId = m.from.id.toString();
    const isOwner = config.ownerId.includes(userId);

    const text = (m.text || m.caption || '').trim();
    const command = text.split(' ')[0].toLowerCase().replace('/', '');
    let db = await getDB();

    if (command === 'addam') {
        if (!isOwner) return conn.sendMessage(chatId, "❌ *Akses Ditolak!*", { parse_mode: 'Markdown' });

        // Cek file di pesan saat ini ATAU di pesan yang di-reply
        const doc = m.document || (m.reply_to_message && m.reply_to_message.document);
        
        if (!doc) {
            return conn.sendMessage(chatId, "⚠️ *Mana filenya?*\nReply file .txt akunnya lalu ketik:\n`/addam 15000 | am tes`", { parse_mode: 'Markdown' });
        }

        const fullInput = args.join(' '); // Menggabungkan semua argumen
        const splitInput = fullInput.split('|');
        
        if (splitInput.length < 2) {
            return conn.sendMessage(chatId, "⚠️ *Format Salah!*\nGunakan tanda `|` sebagai pemisah.\nContoh: `/addam 15000 | am tes`", { parse_mode: 'Markdown' });
        }

        const price = parseInt(splitInput[0].replace(/[^\d]/g, ''));
        const desc = splitInput[1].trim();

        db.stock.push({
            id: Date.now(),
            price: price,
            desc: desc,
            fileId: doc.file_id,
            fileName: doc.file_name
        });

        await saveDB(db);
        return conn.sendMessage(chatId, `✅ *Berhasil!*\n📦 Produk: ${desc}\n💰 Harga: Rp ${price.toLocaleString('id-ID')}\n📂 File: ${doc.file_name}`, { parse_mode: 'Markdown' });
    }

    if (command === 'cekstock') {
        if (db.stock.length === 0) return conn.sendMessage(chatId, "📦 *Stock Kosong.*");
        let msg = `📊 *STOCK READY:* ${db.stock.length} akun.`;
        return conn.sendMessage(chatId, msg, { parse_mode: 'Markdown' });
    }
        if (command === 'delstock') {
        if (!isOwner) return conn.sendMessage(chatId, "❌ *Akses Ditolak!*");
        
        if (db.stock.length === 0) return conn.sendMessage(chatId, "📦 *Stock memang sudah kosong.*");

        if (args.length === 0) {
            // Tampilkan daftar stock dengan nomor indeks
            let list = "🗑️ **PILIH NOMOR STOCK UNTUK DIHAPUS**\n\n";
            db.stock.forEach((item, index) => {
                list += `${index + 1}. ${item.desc} (Rp ${item.price})\n`;
            });
            list += "\nKetik: `/delstock [nomor]`\nContoh: `/delstock 1`";
            return conn.sendMessage(chatId, list, { parse_mode: 'Markdown' });
        }

        const index = parseInt(args[0]) - 1;
        if (isNaN(index) || !db.stock[index]) {
            return conn.sendMessage(chatId, "❌ **Nomor stock tidak valid.**");
        }

        const removed = db.stock.splice(index, 1); // Menghapus item berdasarkan indeks
        await saveDB(db);

        return conn.sendMessage(chatId, `✅ **Berhasil Dihapus!**\n📦 Produk: ${removed[0].desc}\n📂 File: ${removed[0].fileName}`, { parse_mode: 'Markdown' });
    }
    

    if (command === 'buyam') {
        if (db.stock.length === 0) return conn.sendMessage(chatId, "📦 Maaf, stock sedang kosong.");
        let keyboard = [];
        const unique = [...new Map(db.stock.map(item => [item['desc'], item])).values()];
        
        unique.forEach(item => {
            keyboard.push([{ text: `📦 ${item.desc} - Rp${item.price.toLocaleString('id-ID')}`, callback_data: `buyam_pay_${item.id}` }]);
        });

        return conn.sendMessage(chatId, "🛒 *PILIH PAKET AM:*", {
            parse_mode: 'Markdown',
            reply_markup: { inline_keyboard: keyboard }
        });
    }
};

handler.callback = async ({ conn, callback_query, m }) => {
    const chatId = m.chat.id;
    const data = callback_query.data;
    let db = await getDB();

    if (data.startsWith('buyam_pay_')) {
        const stockId = parseInt(data.replace('buyam_pay_', ''));
        const item = db.stock.find(s => s.id === stockId);
        if (!item) return conn.answerCallbackQuery(callback_query.id, { text: "Stock Habis!" });

        const orderId = `AM-${Date.now().toString().slice(-5)}`;
        sessions[chatId] = { item, orderId, isCancelled: false };

        try {
            const qris = await createQris(orderId, item.price);
            const qrUrl = `https://quickchart.io/qr?size=400&text=${encodeURIComponent(qris.payment_number)}`;
            await conn.deleteMessage(chatId, m.message_id).catch(() => {});
            
            const msgQris = await conn.sendPhoto(chatId, qrUrl, {
                caption: `💳 *BAYAR AM PREM*\n📦 *${item.desc}*\n💰 *Rp ${item.price.toLocaleString('id-ID')}*\n🆔 \`${orderId}\``,
                parse_mode: 'Markdown',
                reply_markup: { inline_keyboard: [[{ text: '❌ Batal', callback_data: 'buyam_cancel' }]] }
            });

            const timer = setInterval(async () => {
                if (!sessions[chatId] || sessions[chatId].isCancelled) return clearInterval(timer);
                const status = await checkStatus(orderId, item.price);
                if (status?.status === 'completed' || status?.status === 'paid') {
                    clearInterval(timer);
                    await conn.deleteMessage(chatId, msgQris.message_id).catch(() => {});
                    
                    // Proses Kirim File
                    const dbNow = await getDB();
                    const index = dbNow.stock.findIndex(s => s.desc === item.desc);
                    if (index !== -1) {
                        const sold = dbNow.stock[index];
                        await conn.sendDocument(chatId, sold.fileId, { caption: `✅ *LUNAS!*\nProduk: ${sold.desc}\nOrder: ${orderId}` });
                        dbNow.stock.splice(index, 1);
                        await saveDB(dbNow);
                    }
                    delete sessions[chatId];
                }
            }, 5000);
        } catch (e) { conn.sendMessage(chatId, "❌ Gagal QRIS."); }
    }

    if (data === 'buyam_cancel') {
        if (sessions[chatId]) sessions[chatId].isCancelled = true;
        delete sessions[chatId];
        await conn.deleteMessage(chatId, m.message_id).catch(() => {});
    }
};

handler.command = ['buyam', 'addam', 'cekstock','delstock'];
handler.help = ['buyam', 'buyapp']
handler.tags = ['store']

export default handler;
