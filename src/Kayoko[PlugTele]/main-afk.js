import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database RPG Anda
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

// Handler untuk mendeteksi AFK
const afkBeforeHandler = async ({ conn, m }) => {
    const db = await loadDatabase();
    const userId = m.from.id.toString();

    // --- Cek apakah user kembali dari AFK ---
    if (db[userId] && db[userId].afk > -1) {
        const duration = Math.floor((new Date().getTime() - db[userId].afk) / 1000);
        const [hours, minutes, seconds] = [
            Math.floor(duration / 3600),
            Math.floor((duration % 3600) / 60),
            duration % 60
        ];

        conn.sendMessage(m.chat.id, 
`====== [ AFK SELESAI ] ======

👤 Nama   : @${m.from.username || m.from.first_name}
📑 Alasan : ${db[userId].afkReason || "Tanpa Keterangan"}
🕒 Durasi : ${hours}j ${minutes}m ${seconds}d

=====================`, { reply_to_message_id: m.message_id });

        db[userId].afk = -1;
        db[userId].afkReason = '';
        await saveDatabase(db);
        return;
    }

    // --- Cek apakah ada yang me-reply user yang AFK ---
    const mentionedUser = m.reply_to_message?.from;
    if (mentionedUser) {
        const mentionedId = mentionedUser.id.toString();
        
        if (db[mentionedId] && db[mentionedId].afk > -1) {
            const duration = Math.floor((new Date().getTime() - db[mentionedId].afk) / 1000);
            const [hours, minutes, seconds] = [
                Math.floor(duration / 3600),
                Math.floor((duration % 3600) / 60),
                duration % 60
            ];

            conn.sendMessage(m.chat.id, 
`====== [ PENGGUNA AFK ] ======

👤 Nama   : @${mentionedUser.username || mentionedUser.first_name}
📑 Alasan : ${db[mentionedId].afkReason || "Tanpa Keterangan"}
🕒 Durasi : ${hours}j ${minutes}m ${seconds}d

=====================`, { reply_to_message_id: m.message_id });
        }
    }
};

export default afkBeforeHandler;