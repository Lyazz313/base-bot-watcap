import fs from 'fs/promises';
import path from 'path';
import moment from 'moment-timezone';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Konstanta
const COOLDOWN_TIME = 1 * 60 * 60 * 1000; // 1 jam
const MAX_PROGRESS = 100;
const LOCATIONS = ["Jakarta", "Surabaya", "Bandung", "Yogyakarta", "Bali", "Medan", "Makassar", "Semarang", "Palembang", "Malang"];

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

function getRandomValue(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function calculateReward(level) {
    if (level >= 1 && level <= 5) return getRandomValue(50000, 500000);
    if (level > 5 && level <= 50) return getRandomValue(500000, 1000000);
    return getRandomValue(500000, 3000000);
}

function getWIBTime(timestamp) {
    return new Date(timestamp).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
}

function formatNominal(value) {
    if (value >= 1_000_000_000_000) return `${(value / 1_000_000_000_000).toFixed(1)} Triliun`;
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Miliar`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} Juta`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)} Ribu`;
    return value.toLocaleString('id-ID');
}

function formatCooldown(ms) {
    let seconds = Math.floor((ms / 1000) % 60);
    let minutes = Math.floor((ms / (1000 * 60)) % 60);
    let hours = Math.floor((ms / (1000 * 60 * 60)) % 24);

    let result = [];
    if (hours > 0) result.push(`${hours} jam`);
    if (minutes > 0) result.push(`${minutes} menit`);
    if (seconds > 0) result.push(`${seconds} detik`);

    return result.join(', ');
}

let handler = async ({ conn, m, args }) => {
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
        
        const initialProps = {
            levelGojek: 1, progressGojek: 0, lastGojek: 0, lastGojekStart: 0, money: 0, exp: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        
        await saveDatabase(db);
        
        const tagUser = `@${m.from.username || m.from.first_name || 'Pengguna'}`;
        const type = (args[0] || '').toLowerCase();

        switch (type) {
            case 'mulai':
                const now = Date.now();
                if (now - user.lastGojek < COOLDOWN_TIME) {
                    const remainingTime = COOLDOWN_TIME - (now - user.lastGojek);
                    return conn.sendMessage(m.chat.id, `⏳ Kamu harus menunggu *${formatCooldown(remainingTime)}* sebelum bisa mengantar lagi.`, {
                        reply_to_message_id: m.message_id,
                        parse_mode: 'Markdown'
                    });
                }

                const location = LOCATIONS[getRandomValue(0, LOCATIONS.length - 1)];
                const distance = getRandomValue(1000, 20000);
                const distanceKm = (distance / 1000).toFixed(2);
                const progressGain = getRandomValue(1, 5);
                const reward = calculateReward(user.levelGojek);

                user.lastGojekStart = now;
                user.lastGojek = now;
                user.progressGojek += progressGain;
                user.money += reward;
                user.exp += getRandomValue(1000, 5000);
                
                let messageText = `🚗 *Kamu berhasil mengantar penumpang!*\n\n📍 *Lokasi Tujuan:* ${location}\n📏 *Jarak:* ${distance} meter (${distanceKm} km)\n🕒 *Waktu Mulai:* ${getWIBTime(user.lastGojekStart)} WIB\n\n💰 *Hadiah:* Rp${formatNominal(reward)} Money\n📊 *Progres Gojek:* ${user.progressGojek}%`;
                
                if (user.progressGojek >= MAX_PROGRESS) {
                    user.progressGojek = 0;
                    user.levelGojek += 1;
                    messageText += `\n\n🎉 Selamat ${tagUser}! Kamu naik level Gojek ke level *${user.levelGojek}*!`;
                }
                
                await saveDatabase(db);
                
                return conn.sendMessage(m.chat.id, messageText, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });

            case 'profile':
                const profileMessage = `👤 *Profil Gojek - ${tagUser}*\n\n` +
                    `📈 Level: *${user.levelGojek}*\n` +
                    `📊 Progres: *${user.progressGojek}%*\n` +
                    `💰 Uangmu: *Rp${formatNominal(user.money)}*\n` +
                    `🌟 EXP: *${formatNominal(user.exp)}*\n` +
                    `⏳ Waktu Terakhir Gojek: ${getWIBTime(user.lastGojek)} WIB\n` +
                    `🕒 Waktu Mulai Terakhir: ${user.lastGojekStart ? `${getWIBTime(user.lastGojekStart)} WIB` : 'Belum ada perjalanan'}`;
                    
                return conn.sendMessage(m.chat.id, profileMessage, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });

            default:
                return conn.sendMessage(m.chat.id, '🚫 Perintah tidak dikenali. Gunakan:\n- */gojek mulai*\n- */gojek profile*', {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
        }
    } catch (e) {
        console.error("Error in gojek plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['gojek'];
handler.tags = ['rpg'];
handler.command = ['gojek'];
handler.rpg = true;

export default handler;