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

// Handler utama untuk perintah /afk
var handler = async ({ conn, m, args }) => {
    try {
        const db = await loadDatabase();
        const userId = m.from.id.toString();
        
        if (!db[userId]) {
             db[userId] = {
                 afk: -1,
                 afkReason: ''
             };
        }

        const afkReason = args.join(" ") || "Tanpa Keterangan";

        db[userId].afk = +new Date(); // Set waktu AFK saat ini
        db[userId].afkReason = afkReason;
        
        await saveDatabase(db);
        
        let afkTime = new Date(db[userId].afk);
        let afkTimeString = afkTime.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

        conn.sendMessage(m.chat.id, 
`====== [ AFK MODE ] ======

👤 Nama   : @${m.from.username || m.from.first_name}
📄 Alasan : ${db[userId].afkReason}
🕒 Sejak  : ${afkTimeString}

=====================`, { reply_to_message_id: m.message_id });

    } catch (e) {
        console.error("Error in AFK command plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['afk'];
handler.tags = ['main'];
handler.command = ['afk'];

export default handler;