import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (45 menit)
const cooldownMs = 2700000;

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
    return `${minutes} Menit ${seconds} Detik`;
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
        
        if (typeof user.lastgajian === 'undefined') user.lastgajian = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.exp === 'undefined') user.exp = 0;
        
        const now = new Date().getTime();
        const lastGajianTime = user.lastgajian || 0;

        if (now - lastGajianTime > cooldownMs) {
            const moneyReward = 7000;
            const expReward = 100;
            user.money += moneyReward;
            user.exp += expReward;
            user.lastgajian = now;
            await saveDatabase(db);
            
            return conn.sendMessage(m.chat.id, `Nih gaji lu: *Rp${moneyReward.toLocaleString('id-ID')}* dan *${expReward} EXP*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else {
            const timeLeft = cooldownMs - (now - lastGajianTime);
            const timers = msToTime(timeLeft);
            
            return conn.sendMessage(m.chat.id, `Lu udah ambil jatah hari ini.\nTunggu *${timers}* untuk ambil gaji lagi!`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
    } catch (e) {
        console.error("Error in gajian plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['gajian'];
handler.tags = ['rpg'];
handler.command = ['gaji', 'gajian'];
handler.rpg = true;

export default handler;