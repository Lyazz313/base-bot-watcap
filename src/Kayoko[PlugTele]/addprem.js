import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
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

const handler = async ({ conn, m, args, usedPrefix, command }) => {
    // --- Pengecekan Owner Manual (untuk keamanan ekstra) ---
    const isOwner = global.ownerTele.some(([id]) => id === m.from.id.toString());
    if (!isOwner) {
        return conn.sendMessage(m.chat.id, '❌ Perintah ini hanya bisa digunakan oleh owner bot.', {
            reply_to_message_id: m.message_id
        });
    }
    // --- Akhir Pengecekan Owner ---

    try {
        const db = await loadDatabase();
        
        let targetId;
        // Pengecekan prioritas: 1. Balas pesan, 2. Argumen ID, 3. Tag
        if (m.reply_to_message && m.reply_to_message.from) {
            targetId = m.reply_to_message.from.id.toString();
        } else if (args[0] && !isNaN(parseInt(args[0]))) {
            targetId = args[0];
        } else if (m.mentionedJid && m.mentionedJid.length > 0) {
            targetId = m.mentionedJid[0].toString();
        } else {
            return conn.sendMessage(m.chat.id, `⚠️ Balas pesan pengguna, tag pengguna, atau masukkan ID pengguna yang ingin dijadikan premium.\nContoh:\n* /addprem @user\n* /addprem IDTELE`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const targetUser = db[targetId];
        
        if (!targetUser || !targetUser.registered) {
            const targetName = targetUser?.name || `@${targetId.split('@')[0]}`;
            return conn.sendMessage(m.chat.id, `❌ Pengguna ${targetName} belum terdaftar di sistem RPG.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        targetUser.premium = true;
        await saveDatabase(db);
        
        const targetName = targetUser.name || `@${targetId.split('@')[0]}`;
        const successMessage = `✅ Berhasil! Pengguna ${targetName} sekarang adalah premium.`;
        
        return conn.sendMessage(m.chat.id, successMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error('Error in addprem plugin:', e);
        return conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['addprem <tag/id>', 'addpremium <tag/id>'];
handler.tags = ['owner'];
handler.command = ['addprem', 'addpremium'];
handler.owner = true;
handler.rpg = true;

export default handler;