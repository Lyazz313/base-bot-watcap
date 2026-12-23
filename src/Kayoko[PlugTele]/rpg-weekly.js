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

function getRandomReward(reward) {
    return Math.floor(Math.random() * (reward.max - reward.min + 1)) + reward.min;
}

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    let hours = Math.floor((duration / (1000 * 60 * 60)) % 24);
    let days = Math.floor(duration / (1000 * 60 * 60 * 24));
    
    let parts = [];
    if (days > 0) parts.push(`${days} Hari`);
    if (hours > 0) parts.push(`${hours} Jam`);
    if (minutes > 0) parts.push(`${minutes} Menit`);
    if (seconds > 0) parts.push(`${seconds} Detik`);
    
    return parts.join(', ');
}

const rewards = {
  exp: { min: 15000, max: 20000 },
  money: { min: 30000, max: 50000 },
  potion: { min: 5, max: 10 },
  uncommon: { min: 10, max: 20 },
  mythic: { min: 1, max: 3 },
  legendary: { min: 0, max: 1 }
};

const cooldownMs = 604800000; // 7 hari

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
        const currentTime = new Date().getTime();
        
        // Inisialisasi properti pengguna
        const initialProps = {
            exp: 0, money: 0, potion: 0, mythic: 0, legendary: 0, uncommon: 0, lastweekly: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        if (currentTime - user.lastweekly < cooldownMs) {
            const remainingTime = cooldownMs - (currentTime - user.lastweekly);
            const formattedTime = msToTime(remainingTime);
            let percentage = Math.floor(((currentTime - user.lastweekly) / cooldownMs) * 100);
            let progressBar = `⌛ [${'■'.repeat(Math.floor(percentage / 10))}${'□'.repeat(10 - Math.floor(percentage / 10))}] ${percentage}%`;
            
            return conn.sendMessage(m.chat.id, `⏳ *Kamu sudah mengklaim reward mingguan!*\nTunggu sampai cooldown berakhir dalam: *${formattedTime}*\n${progressBar}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let text = '🎊 *Selamat! Reward Mingguan Telah Tiba!* 🎊\n\n';
        text += `📦 *Berikut hadiahmu:* \n`;
        
        for (let reward of Object.keys(rewards)) {
            let earned = getRandomReward(rewards[reward]);
            user[reward] += earned;
            
            let emoji = '';
            if (reward === 'exp') emoji = '✨';
            else if (reward === 'money') emoji = '💰';
            else if (reward === 'potion') emoji = '🧪';
            else if (reward === 'mythic') emoji = '🔮';
            else if (reward === 'uncommon') emoji = '📦';
            else if (reward === 'legendary') emoji = '🏆';
            
            text += `*+${earned.toLocaleString('id-ID')}* ${emoji} ${reward.charAt(0).toUpperCase() + reward.slice(1)}\n`;
        }
        
        user.lastweekly = currentTime;
        await saveDatabase(db);

        text += `\n⚔️ *Pertahankan usahamu, ${user.name || m.from.first_name}, dalam perjalanan ini!*`;
        
        conn.sendMessage(m.chat.id, "⚙️ Mengumpulkan reward...", { reply_to_message_id: m.message_id });
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        conn.sendMessage(m.chat.id, text.trim(), {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in weekly plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['weekly'];
handler.tags = ['rpg'];
handler.command = ['weekly', 'mingguan'];
handler.rpg = true;

export default handler;