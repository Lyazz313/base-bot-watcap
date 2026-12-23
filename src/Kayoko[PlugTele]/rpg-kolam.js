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
        
        // Inisialisasi properti ikan jika belum ada
        const fishProps = ['kepiting', 'lobster', 'udang', 'cumi', 'gurita', 'buntal', 'lele', 'dory', 'orca', 'lumba', 'paus', 'hiu', 'level', 'exp'];
        fishProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });
        await saveDatabase(db);
        
        let totalKecil = user.kepiting + user.lobster + user.udang + user.cumi + user.gurita + user.buntal + user.lele;
        let totalBesar = user.dory + user.orca + user.lumba + user.paus + user.hiu;

        let smallFish = `
╭━━━━「 *BIO* 」   
┊ *💌 Nama :* ${user.registered ? user.name : 'Pengguna'}
┊ *📊 Level :* ${user.level}
┊ *✨ Exp :* ${user.exp.toLocaleString('id-ID')}
╰═┅═━––––––─ׄ✧

╭━━━━「 *IKAN KECIL* 」
┊🦀 Kepiting : *${user.kepiting.toLocaleString('id-ID')}*
┊🦞 Lobster  : *${user.lobster.toLocaleString('id-ID')}*
┊🦐 Udang    : *${user.udang.toLocaleString('id-ID')}*
┊🦑 Cumi     : *${user.cumi.toLocaleString('id-ID')}*
┊🐙 Gurita   : *${user.gurita.toLocaleString('id-ID')}*
┊🐡 Buntal   : *${user.buntal.toLocaleString('id-ID')}*
┊🐟 Lele     : *${user.lele.toLocaleString('id-ID')}*
╰═┅═━––––––─ׄ✧
🎏 Total Jenis: *7*
🎏 Total Ikan : *${totalKecil.toLocaleString('id-ID')}*

╭━━━━「 *IKAN BESAR* 」
┊🐠 Dory     : *${user.dory.toLocaleString('id-ID')}*
┊🐳 Orca     : *${user.orca.toLocaleString('id-ID')}*
┊🐬 Lumba    : *${user.lumba.toLocaleString('id-ID')}*
┊🐋 Paus     : *${user.paus.toLocaleString('id-ID')}*
┊🦈 Hiu      : *${user.hiu.toLocaleString('id-ID')}*
╰═┅═━––––––─ׄ✧
🎏 Total Jenis: *5*
🎏 Total Ikan : *${totalBesar.toLocaleString('id-ID')}*

📦 *Total Keseluruhan:* ${(totalKecil + totalBesar).toLocaleString('id-ID')} Ikan
`.trim();

        conn.sendMessage(m.chat.id, smallFish, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in kolam plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['kolam'];
handler.tags = ['rpg'];
handler.command = ['kolam', 'kotakikan', 'kolamikan'];
handler.rpg = true;

export default handler;