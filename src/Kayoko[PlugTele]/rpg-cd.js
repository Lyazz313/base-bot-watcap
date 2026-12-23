import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Definisikan cooldown untuk setiap aktivitas (dalam milidetik)
const cooldowns = {
    berburu: 50 * 60 * 1000,        // 50 menit
    fishing: 120000,                // 2 menit (asumsi)
    adventure: 10 * 60 * 1000,      // 10 menit
    duel: 10 * 60 * 1000,           // 10 menit (asumsi)
    war: 30 * 60 * 1000,            // 30 menit (asumsi)
    dungeon: 20 * 60 * 1000,        // 20 menit (asumsi)
    mining: 3 * 60 * 1000,          // 3 menit
    bansos: 50 * 60 * 1000,         // 50 menit
    hourly: 60 * 60 * 1000,         // 1 jam (asumsi)
    claim: 12 * 60 * 60 * 1000,     // 12 jam
    weekly: 7 * 24 * 60 * 60 * 1000, // 7 hari (asumsi)
    monthly: 30 * 24 * 60 * 60 * 1000, // 30 hari (asumsi)
};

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

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    let hours = Math.floor((duration / (1000 * 60 * 60)) % 24);
    let days = Math.floor(duration / (1000 * 60 * 60 * 24));

    let parts = [];
    if (days > 0) parts.push(`${days}h`);
    if (hours > 0) parts.push(`${hours}j`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0) parts.push(`${seconds}d`);

    return parts.length > 0 ? parts.join(' ') : 'Ready!';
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
        let now = new Date().getTime();
        let str = `*—「 Cooldown 」—*\n\n`;

        const checkCooldown = (lastTime, cooldownDuration) => {
            if (lastTime && now - lastTime < cooldownDuration) {
                const remaining = cooldownDuration - (now - lastTime);
                return `⏳ ${msToTime(remaining)}`;
            }
            return `✅ Ready`;
        };

        str += `*Berburu :* ${checkCooldown(user.lastberburu, cooldowns.berburu)}\n`;
        str += `*Memancing :* ${checkCooldown(user.lastfishing, cooldowns.fishing)}\n`;
        str += `*Adventure :* ${checkCooldown(user.lastadventure, cooldowns.adventure)}\n`;
        str += `*Duel :* ${checkCooldown(user.lastduel, cooldowns.duel)}\n`;
        str += `*War :* ${checkCooldown(user.lastwar, cooldowns.war)}\n`;
        str += `*Dungeon :* ${checkCooldown(user.lastdungeon, cooldowns.dungeon)}\n`;
        str += `*Mining :* ${checkCooldown(user.lastmining, cooldowns.mining)}\n`;
        str += `*Bansos :* ${checkCooldown(user.lastbansos, cooldowns.bansos)}\n`;
        str += `*Hourly :* ${checkCooldown(user.lasthourly, cooldowns.hourly)}\n`;
        str += `*Claim :* ${checkCooldown(user.lastclaim, cooldowns.claim)}\n`;
        str += `*Weekly :* ${checkCooldown(user.lastweekly, cooldowns.weekly)}\n`;
        str += `*Monthly :* ${checkCooldown(user.lastmonthly, cooldowns.monthly)}\n\n`;

        str += `*Warn:* ${user.warn || 0}\n`;
        str += `*Banned:* ${user.banned ? 'Ya ✅' : 'Tidak ❌'}`;
        
        await conn.sendMessage(m.chat.id, str, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in cooldown plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['cd','cooldown'];
handler.tags = ['rpg'];
handler.command = ['cd', 'cooldown'];
handler.rpg = true;

export default handler;