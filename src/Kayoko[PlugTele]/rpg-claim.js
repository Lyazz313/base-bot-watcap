import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (12 jam)
const cooldownMs = 43200000;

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

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    let hours = Math.floor((duration / (1000 * 60 * 60)) % 24);
    return `${hours} jam, ${minutes} menit, ${seconds} detik`;
}

const handler = async ({ conn, m, usedPrefix }) => {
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
        
        if (typeof user.lastclaim === 'undefined') user.lastclaim = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.potion === 'undefined') user.potion = 0;
        
        const now = new Date().getTime();
        const last = user.lastclaim || 0;

        if (now - last > cooldownMs) {
            const moneyReward = 1000;
            const potionReward = 1;
            user.money += moneyReward;
            user.potion += potionReward;
            user.lastclaim = now;
            await saveDatabase(db);
            
            return conn.sendMessage(m.chat.id, `Kamu sudah mengambil hadiah!\n\nKamu Mendapatkan:
- Uang: *Rp${moneyReward.toLocaleString('id-ID')}*
- Potion: *${potionReward}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else {
            const remainingTime = cooldownMs - (now - last);
            const timers = msToTime(remainingTime);
            return conn.sendMessage(m.chat.id, `Silahkan Tunggu *${timers}* Lagi Untuk Bisa Mengambil.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
    } catch (e) {
        console.error("Error in claim plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['claim'];
handler.tags = ['rpg'];
handler.command = ['bonus', 'hadiah', 'claim'];
handler.rpg = true;

export default handler;