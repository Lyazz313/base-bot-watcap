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

    let parts = [];
    if (hours > 0) parts.push(`${hours} Jam`);
    if (minutes > 0) parts.push(`${minutes} Menit`);
    if (seconds > 0) parts.push(`${seconds} Detik`);

    return parts.join(' ');
}

let handler = async ({ conn, m, args, usedPrefix, command }) => {
    try {
        const robberId = m.from.id.toString();
        const db = await loadDatabase();
        
        let targetId;
        if (m.reply_to_message && m.reply_to_message.from) {
            targetId = m.reply_to_message.from.id.toString();
        } else {
            return conn.sendMessage(m.chat.id, `❌ Balas pesan pengguna yang ingin kamu rampok!`, {
                reply_to_message_id: m.message_id
            });
        }
        
        if (robberId === targetId) {
            return conn.sendMessage(m.chat.id, `❌ Kamu tidak bisa merampok diri sendiri!`, {
                reply_to_message_id: m.message_id
            });
        }
        
        if (!db[robberId] || !db[robberId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.`, {
                reply_to_message_id: m.message_id
            });
        }

        if (!db[targetId] || !db[targetId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Target belum terdaftar di sistem RPG.`, {
                reply_to_message_id: m.message_id
            });
        }
        
        let robber = db[robberId];
        let target = db[targetId];

        if (typeof robber.lastrob === 'undefined') robber.lastrob = 0;
        if (typeof robber.money === 'undefined') robber.money = 0;
        if (typeof target.money === 'undefined') target.money = 0;
        if (typeof target.shield === 'undefined') target.shield = false;
        if (typeof target.shieldDurability === 'undefined') target.shieldDurability = 0;
        await saveDatabase(db);
        
        const now = new Date().getTime();
        const remainingTime = cooldownMs - (now - robber.lastrob);

        if (remainingTime > 0) {
            const timers = msToTime(remainingTime);
            return conn.sendMessage(m.chat.id, `Anda sudah merampok dan berhasil sembunyi, tunggu *${timers}* untuk merampok lagi`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let dapat = Math.floor(Math.random() * 100000);
        let denda = Math.floor(Math.random() * (500000 - 1000) + 1000);
        
        if (target.shield && target.shieldDurability > 0) {
            target.shieldDurability -= 1;
            if (target.shieldDurability <= 0) {
                target.shield = false;
                robber.money = Math.max(0, robber.money - denda);
                conn.sendMessage(m.chat.id, `Target memiliki shield, tetapi sekarang shield mereka sudah rusak dan hilang! Kamu tertangkap polisi dan didenda *Rp${denda.toLocaleString('id-ID')}*.`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            } else {
                robber.money = Math.max(0, robber.money - denda);
                conn.sendMessage(m.chat.id, `Kamu gagal merampok karena target memiliki shield! Kamu tertangkap polisi dan didenda sebesar *Rp${denda.toLocaleString('id-ID')}*.`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            }
            await saveDatabase(db);
            return;
        }

        if (target.money < 10000) {
             return conn.sendMessage(m.chat.id, `Target tidak memiliki cukup uang!`, {
                reply_to_message_id: m.message_id
            });
        }
        
        target.money -= dapat;
        robber.money += dapat;
        robber.lastrob = now;
        await saveDatabase(db);

        conn.sendMessage(m.chat.id, `Berhasil merampok uang target sebesar *Rp${dapat.toLocaleString('id-ID')}*`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in merampok plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['merampok'];
handler.tags = ['rpg'];
handler.command = ['merampok', 'rob'];
handler.rpg = true;

export default handler;