import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

async function loadDatabase() {
    try {
        const data = await fs.readFile(DATABASE_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        if (e.code === 'ENOENT') {
            await fs.writeFile(DATABASE_PATH, JSON.stringify({}), 'utf-8');
            return {};
        }
        throw e;
    }
}

async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

const handler = async ({ conn, m, args, usedPrefix }) => {
    // --- PENGECEKAN OWNER MANUAL ---
    const isOwner = global.ownerTele.some(([id]) => id === m.from.id.toString());
    if (!isOwner) {
        return conn.sendMessage(m.chat.id, '❌ Perintah ini hanya bisa digunakan oleh owner bot.', {
            reply_to_message_id: m.message_id
        });
    }
    // --- AKHIR PENGECEKAN OWNER ---

    try {
        const db = await loadDatabase();
        
        let targetId;
        let amount;
        let targetName = 'diri sendiri';

        if (m.mentionedJid && m.mentionedJid.length > 0) {
            targetId = m.mentionedJid[0].toString();
            amount = parseInt(args[1]); // Mengambil jumlah dari args[1]
            targetName = m.mentionedJid[0].first_name || 'Pengguna';
        } else {
            targetId = m.from.id.toString();
            amount = parseInt(args[0]); // Mengambil jumlah dari args[0]
            targetName = m.from.first_name || 'Anda';
        }

        if (isNaN(amount) || amount <= 0) {
            return conn.sendMessage(m.chat.id, `⚠️ Format salah. Gunakan:\n*${usedPrefix}addmoney <jumlah>*\n*${usedPrefix}addmoney @user <jumlah>*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        if (!db[targetId] || !db[targetId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Pengguna ${targetName} belum terdaftar di sistem RPG.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const user = db[targetId];
        user.money = (user.money || 0) + amount;
        user.balance = (user.money || 0) + (user.bank || 0);

        await saveDatabase(db);
        
        const successMessage = `✅ Berhasil menambahkan ${amount.toLocaleString('id-ID')} money untuk ${targetName}.`;
        return conn.sendMessage(m.chat.id, successMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error('Error in addmoney plugin:', e);
        return conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['addmoney <jumlah>', 'addmoney @user <jumlah>'];
handler.tags = ['owner'];
handler.command = ['addmoney'];
handler.owner = true;

export default handler;