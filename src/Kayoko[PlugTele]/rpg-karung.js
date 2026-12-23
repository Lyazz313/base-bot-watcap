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

let handler = async ({ conn, m, usedPrefix, command }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        
        // Inisialisasi properti item sampah jika belum ada
        const trashProps = ['botol', 'kardus', 'kaleng', 'gelas', 'plastik'];
        trashProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });
        await saveDatabase(db);
        
        let botol = user.botol.toLocaleString();
        let kardus = user.kardus.toLocaleString();
        let kaleng = user.kaleng.toLocaleString();
        let gelas = user.gelas.toLocaleString();
        let plastik = user.plastik.toLocaleString();
        const tag = m.from.first_name || 'Pengguna';

        let ndy = `
 ===== *ISI KARUNG MU* =====
 
 *👤 User: ${tag}*
 *🍼 Botol:   ${botol}*
 *📦 Kardus:   ${kardus}*
 *🍾 Kaleng:   ${kaleng}*
 *🍶 Gelas:   ${gelas}*
 *🥡 Plastik:   ${plastik}* `.trim();
        conn.sendMessage(m.chat.id, ndy, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in karung plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['karung'];
handler.tags = ['rpg'];
handler.command = ['karung', 'sampah'];
handler.rpg = true;

export default handler;