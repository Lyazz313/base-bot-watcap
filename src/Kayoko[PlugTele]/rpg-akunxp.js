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

const handler = async ({ conn, m, usedPrefix, command }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();
        
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah *${usedPrefix}daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const user = db[userId];
        
        // Inisialisasi 'sand' jika belum ada
        if (typeof user.sand === 'undefined') {
            user.sand = 0;
            await saveDatabase(db);
        }

        const userName = m.from.first_name || 'Pengguna';
        let totalEksplorasi = user.sand;
        let ekplorasiFormatted = totalEksplorasi.toLocaleString('id-ID');
        
        let title = '';
        if (totalEksplorasi >= 1000) {
            title = 'Sang Legenda';
        } else if (totalEksplorasi >= 100) {
            title = 'Pecinta Alam';
        } else if (totalEksplorasi >= 25) {
            title = 'Penyelamat Alam';
        } else {
            title = 'Pemula';
        }

        let response = `📊 *Statistik Eksplorasi Anda* 📊
🧑🏻‍💻 *Petualang:* ${userName}
🌟 *Total Eksplorasi:* ${ekplorasiFormatted} kali
🏆 *Title:* ${title}`;

        return conn.sendMessage(m.chat.id, response, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        console.error(error);
        return conn.sendMessage(m.chat.id, 'Terjadi kesalahan saat mengambil data eksplorasi Anda.', {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['akunxp'];
handler.tags = ['rpg'];
handler.command = ['akunxp', 'akunexp'];
handler.register = true;
handler.rpg = true;

export default handler;