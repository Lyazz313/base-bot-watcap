import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (7 hari)
const cooldownMs = 604800000;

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
    let days = Math.floor(duration / (1000 * 60 * 60 * 24));
    
    let parts = [];
    if (days > 0) parts.push(`${days} hari`);
    if (hours > 0) parts.push(`${hours} jam`);
    if (minutes > 0) parts.push(`${minutes} menit`);
    if (seconds > 0) parts.push(`${seconds} detik`);
    
    return parts.join(', ');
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
        const now = new Date().getTime();
        
        // Inisialisasi properti pengguna
        if (typeof user.lastmulung === 'undefined') user.lastmulung = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.exp === 'undefined') user.exp = 0;
        if (typeof user.kardus === 'undefined') user.kardus = 0;
        
        await saveDatabase(db);
        
        const remainingTime = cooldownMs - (now - user.lastmulung);
        if (remainingTime > 0) {
            const timers = msToTime(remainingTime);
            return conn.sendMessage(m.chat.id, `Kamu Sudah Merampok Bank\nTunggu Selama *${timers}* Lagi`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const moneyReward = Math.floor(Math.random() * 30000);
        const expReward = Math.floor(Math.random() * 999);
        const kardusReward = Math.floor(Math.random() * 1000);

        user.money += moneyReward;
        user.exp += expReward;
        user.kardus += kardusReward;
        user.lastmulung = now;
        await saveDatabase(db);
        
        let pesan = `Selamat Kamu Mendapatkan :
💰 Uang: *${moneyReward}*
📦 Kardus: *${kardusReward}*
✨ Exp: *${expReward}*`;
        
        conn.sendMessage(m.chat.id, pesan, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in maling plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['maling'];
handler.tags = ['rpg'];
handler.command = ['maling'];
handler.rpg = true;

export default handler;