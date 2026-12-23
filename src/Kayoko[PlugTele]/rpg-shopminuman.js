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

let handler = async ({ conn, m, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let list = `
*📦 SHOP MINUMAN SEHAT & HALAL* 📦

1. 🥤 Aqua - 300 💵
2. 🧃 Teh Pucuk - 500 💵
3. 🥤 Le Minerale - 400 💵
4. 🧃 Floridina - 600 💵
5. 🥛 Ultra Milk - 1000 💵
6. 🧃 Buavita - 1100 💵
7. 🧃 Bear Brand - 1200 💵
8. 🧃 Hydro Coco - 900 💵
9. 🥛 Indomilk - 950 💵
10. 🧃 You C1000 - 1300 💵

Gunakan perintah:
➡️ */buyminuman [nama] [jumlah]*
Contoh: */buyminuman aquA 2*
`.trim();

        conn.sendMessage(m.chat.id, list, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } catch (e) {
        console.error("Error in shopminuman plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['shopminuman'];
handler.tags = ['rpg'];
handler.command = ['shopminuman'];
handler.rpg = true;

export default handler;