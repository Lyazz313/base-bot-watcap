import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

const COOLDOWN_TIME = 60 * 60 * 1000; // 1 jam
const countries = ["Amerika", "Belanda", "China", "Inggris", "India", "Indonesia", "Italia", "Jepang", "Korea", "Malaysia", "Rusia", "Singapura", "Spanyol", "Thailand", "Jerman"];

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

function clockString(ms) {
    let seconds = Math.floor((ms / 1000) % 60);
    let minutes = Math.floor((ms / (1000 * 60)) % 60);
    let hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
    let days = Math.floor(ms / (1000 * 60 * 60 * 24));

    let parts = [];
    if (days > 0) parts.push(`${days} hari`);
    if (hours > 0) parts.push(`${hours} jam`);
    if (minutes > 0) parts.push(`${minutes} menit`);
    if (seconds > 0) parts.push(`${seconds} detik`);

    return parts.join(', ');
}

let handler = async ({ conn, m, args, command }) => {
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
        const currentTime = Date.now();
        
        // Inisialisasi properti pengguna
        if (typeof user.lastberlayar === 'undefined') user.lastberlayar = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.exp === 'undefined') user.exp = 0;
        if (typeof user.legendary === 'undefined') user.legendary = 0;
        await saveDatabase(db);

        const choice = parseInt(args[0]) - 1;

        if (command === 'kapal') {
            const countryList = countries.map((country, index) => `${index + 1}. ${country}`).join('\n');
            await conn.sendMessage(m.chat.id, `🚢 Berlayar menuju berbagai dunia. Berikut adalah negara yang dapat dikunjungi:\n\n${countryList}\n\nContoh: */berlayar 10*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else if (command === 'berlayar') {
            if (isNaN(choice) || choice < 0 || choice >= countries.length) {
                return conn.sendMessage(m.chat.id, `Pilihan tidak valid. Silakan pilih negara dengan mengetik */berlayar <nomor>*.`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            }

            if (currentTime - user.lastberlayar < COOLDOWN_TIME) {
                const remainingTime = COOLDOWN_TIME - (currentTime - user.lastberlayar);
                return conn.sendMessage(m.chat.id, `⏳ Harap tunggu *${clockString(remainingTime)}* sebelum berlayar lagi.`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            }

            const selectedCountry = countries[choice];

            // Simulasi perjalanan dan rewards
            let moneyReward = getRandomValue(3000000, 100);
            let expReward = getRandomValue(100000, 1000);
            let legendaryReward = getRandomValue(30, 12);

            user.money += moneyReward;
            user.exp += expReward;
            user.legendary += legendaryReward;
            user.lastberlayar = currentTime;
            await saveDatabase(db);
            
            let message = `🚢 Perjalanan menuju ${selectedCountry} berhasil 🌎\n\nKamu mendapatkan:\n💰 Money: *Rp${moneyReward.toLocaleString('id-ID')}*\n🧪 Exp: *${expReward.toLocaleString('id-ID')}*\n🏆 Legendary: *${legendaryReward}*`;

            await conn.sendMessage(m.chat.id, message, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

    } catch (e) {
        console.error("Error in berlayar plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['kapal', 'berlayar <nomor>'];
handler.tags = ['rpg'];
handler.command = ['kapal', 'berlayar'];
handler.rpg = true;

export default handler;