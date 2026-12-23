import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database RPG Anda
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Fungsi helper untuk membaca database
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

// Fungsi helper untuk menyimpan database
async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

const handler = async ({ conn, m, command }) => {
    const chatId = m.chat.id.toString();

    // 1. Cek apakah ini adalah grup
    if (m.chat.type !== 'group') {
        return conn.sendMessage(m.chat.id, '❌ Perintah ini hanya bisa digunakan di dalam grup.', {
            reply_to_message_id: m.message_id
        });
    }

    // 2. Cek apakah pengguna adalah admin
    const chatMember = await conn.getChatMember(chatId, m.from.id);
    const isAdmin = chatMember.status === 'creator' || chatMember.status === 'administrator';
    
    if (!isAdmin) {
        return conn.sendMessage(m.chat.id, '❌ Maaf, hanya admin grup yang bisa menggunakan perintah ini.', {
            reply_to_message_id: m.message_id
        });
    }

    try {
        const db = await loadDatabase();
        
        // Inisialisasi pengaturan chat jika belum ada
        if (!db[chatId]) {
            db[chatId] = { nsfw: false };
        }

        let message;
        if (command === 'on_nsfw') {
            db[chatId].nsfw = true;
            message = '✅ Mode NSFW telah diaktifkan di grup ini!';
        } else if (command === 'off_nsfw') {
            db[chatId].nsfw = false;
            message = '⛔ Mode NSFW telah dinonaktifkan di grup ini.';
        }
        
        await saveDatabase(db);
        
        conn.sendMessage(m.chat.id, message, {
            reply_to_message_id: m.message_id
        });

    } catch (e) {
        console.error('Error toggling NSFW:', e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat mengubah pengaturan NSFW: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['on_nsfw', 'off_nsfw'];
handler.tags = ['admin'];
handler.command = ['on_nsfw', 'off_nsfw'];
handler.group = true;
handler.admin = true;

export default handler;