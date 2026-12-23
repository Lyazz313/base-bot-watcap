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
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let user = db[userId];

        // Inisialisasi properti buah jika belum ada
        const fruitProps = ['pisang', 'anggur', 'mangga', 'jeruk', 'apel'];
        fruitProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });
        await saveDatabase(db);

        let ini_txt = `[ *GUDANG BUAH KAMU* ]\n\n`;
        ini_txt += `🍌 Pisang: *${user.pisang}*\n`;
        ini_txt += `🍇 Anggur: *${user.anggur}*\n`;
        ini_txt += `🥭 Mangga: *${user.mangga}*\n`;
        ini_txt += `🍊 Jeruk:  *${user.jeruk}*\n`;
        ini_txt += `🍎 Apel:   *${user.apel}*\n\n`;
        ini_txt += `Ketik */jual* untuk menjual buah.`;

        conn.sendMessage(m.chat.id, ini_txt, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in buah plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['buah'];
handler.tags = ['rpg'];
handler.command = ['buah', 'fruits'];
handler.rpg = true;

export default handler;