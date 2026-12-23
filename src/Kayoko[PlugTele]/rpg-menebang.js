import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (3 menit)
const cooldownMs = 180000;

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

function clockString(ms) {
    let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
    let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
    return `*${m}* Menit *${s}* Detik`;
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

        let user = db[userId];
        
        // Inisialisasi properti pengguna jika belum ada
        const initialProps = {
            health: 100, lastmining: 0, wood: 0, rock: 0, iron: 0, diamond: 0, exp: 0, money: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });

        if (user.health < 80) {
            return conn.sendMessage(m.chat.id, 'Minimal 80 Health Untuk Menebang\n*Ketik: /heal* Untuk Menggunakan Potion', {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const now = new Date().getTime();
        const remainingTime = cooldownMs - (now - user.lastmining);

        if (remainingTime > 0) {
            const timers = clockString(remainingTime);
            return conn.sendMessage(m.chat.id, `Kamu Sudah Menebang, Tunggu Selama ${timers}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const kayu = Math.floor(Math.random() * 151);
        const batu = Math.floor(Math.random() * 101);
        const iron = Math.floor(Math.random() * 101);
        const diamond = Math.floor(Math.random() * 11);
        const exp = Math.floor(Math.random() * 501);
        const uang = Math.floor(Math.random() * 501);
        
        user.wood += kayu;
        user.rock += batu;
        user.iron += iron;
        user.diamond += diamond;
        user.exp += exp;
        user.money += uang;
        user.lastmining = now;

        await saveDatabase(db);
        
        const str = `
Kamu Menebang Dan Mendapatkan:
🪵 Wood: *${kayu}*
🪨 Rock: *${batu}*
⚙️ Iron: *${iron}*
💎 Diamond: *${diamond}*
✨ Exp: *${exp}*
💰 Money: *${uang}*
`.trim();
        
        await conn.sendMessage(m.chat.id, 'Menebang....', { reply_to_message_id: m.message_id });
        await conn.sendMessage(m.chat.id, str, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });

    } catch (e) {
        console.error("Error in menebang plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['menebang'];
handler.tags = ['rpg'];
handler.command = ['menebang'];
handler.rpg = true;

export default handler;