import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 3600000; // 1 jam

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

    hours = (hours < 10) ? "0" + hours : hours;
    minutes = (minutes < 10) ? "0" + minutes : minutes;
    seconds = (seconds < 10) ? "0" + seconds : seconds;

    return `${hours} jam ${minutes} menit ${seconds} detik`;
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
        
        if (typeof user.lastpractice === 'undefined') user.lastpractice = 0;
        if (typeof user.health === 'undefined') user.health = 100;
        if (typeof user.attack === 'undefined') user.attack = 0;

        const now = new Date().getTime();
        const last = user.lastpractice || 0;

        if (now - last < cooldownMs) {
            const remainingTime = cooldownMs - (now - last);
            return conn.sendMessage(m.chat.id, `⏰ Anda hanya dapat berlatih sekali dalam 1 jam.\nTunggu selama *${msToTime(remainingTime)}* lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        user.lastpractice = now;

        let userAttack = Math.floor(Math.random() * 100) + 50;
        let healthIncrease = userAttack * 3;
        user.health += healthIncrease;
        user.attack += userAttack;
        await saveDatabase(db);

        let message = `🏋️ Anda sedang berlatih dan mendapatkan peningkatan:
\n❤️ Kesehatan sekarang: *${user.health.toLocaleString('id-ID')}*
⚔️ Attack sekarang: *${user.attack.toLocaleString('id-ID')}*
\nAnda dapat berlatih lagi dalam *1 jam*.`;

        conn.sendMessage(m.chat.id, message, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in berlatih plugin:", e);
        conn.sendMessage(m.chat.id, '❌ Terjadi kesalahan saat berlatih.', {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['berlatih'];
handler.tags = ['rpg'];
handler.command = ['berlatih'];
handler.rpg = true;
handler.limit = true;
handler.group = true;

export default handler;