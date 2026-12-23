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
        
        // Inisialisasi properti hewan jika belum ada
        const animalProps = ['banteng', 'harimau', 'gajah', 'kambing', 'panda', 'buaya', 'kerbau', 'sapi', 'monyet', 'babihutan', 'babi', 'ayam'];
        animalProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });
        await saveDatabase(db);

        // Total hewan besar
        let totalHewanBesar = user.banteng + user.harimau + user.gajah + user.buaya + user.kerbau + user.sapi + user.babihutan + user.babi;

        // Hewan-hewan besar
        let hewanBesar = `
*Hewan-hewan Besar (Total: ${totalHewanBesar}):*
• 🐂 Banteng:    *${user.banteng}* Ekor
• 🐅 Harimau:    *${user.harimau}* Ekor
• 🐘 Gajah:    *${user.gajah}* Ekor
• 🐊 Buaya:    *${user.buaya}* Ekor
• 🐃 Kerbau:    *${user.kerbau}* Ekor
• 🐄 Sapi:    *${user.sapi}* Ekor
• 🐗 Babi Hutan: *${user.babihutan}* Ekor
• 🐖 Babi:    *${user.babi}* Ekor
`;

        // Total hewan kecil
        let totalHewanKecil = user.kambing + user.panda + user.monyet + user.ayam;

        // Hewan-hewan kecil
        let hewanKecil = `
*Hewan-hewan Kecil (Total: ${totalHewanKecil}):*
• 🐐 Kambing:    *${user.kambing}* Ekor
• 🐼 Panda:    *${user.panda}* Ekor
• 🐒 Monyet:    *${user.monyet}* Ekor
• 🐔 Ayam:    *${user.ayam}* Ekor
`;

        let ndy = `
*List Hewan Di Kandang*
${hewanBesar}
${hewanKecil}
        `.trim();
        conn.sendMessage(m.chat.id, ndy, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in kandang plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['kandang'];
handler.tags = ['rpg'];
handler.command = ['kandang'];
handler.rpg = true;

export default handler;