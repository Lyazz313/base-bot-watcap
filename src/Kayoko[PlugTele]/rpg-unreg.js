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

const handler = async ({ conn, m, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu tidak terdaftar di sistem RPG.`, {
                reply_to_message_id: m.message_id
            });
        }
        
        // Hapus data pengguna dari database
        delete db[userId];
        await saveDatabase(db);

        return conn.sendMessage(m.chat.id, `✅ Pendaftaran berhasil dibatalkan! Semua data RPG Anda telah dihapus.`, {
            reply_to_message_id: m.message_id
        });

    } catch (e) {
        console.error("Error in unreg plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat membatalkan pendaftaran: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['unreg'];
handler.tags = ['rpg'];
handler.command = ['unreg'];
handler.rpg = true;

export default handler;