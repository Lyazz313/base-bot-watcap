import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Konfigurasi airdrop
const airdrops = [
    { type: 'Common', limit: 1, money: 50000, potion: 5, weight: 50 },
    { type: 'Uncommon', limit: 5, money: 100000, potion: 10, weight: 30 },
    { type: 'Rare', limit: 15, money: 500000, potion: 30, weight: 15 },
    { type: 'Epic', limit: 25, money: 1000000, potion: 50, weight: 4 },
    { type: 'Legendary', limit: 100, money: 2000000, potion: 75, weight: 1 },
    { type: 'Special', limit: 120, money: 3000000, potion: 100, weight: 0.5 },
    { type: 'Mythic', limit: 1000, money: 5000000, potion: 1000, weight: 0.1 }
];

const cooldownInMs = 15 * 60 * 1000; // 15 menit dalam milidetik

// Fungsi untuk memuat database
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

// Fungsi untuk menyimpan database
async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

// Fungsi untuk mendapatkan airdrop secara acak berdasarkan bobot
function getRandomAirdrop() {
    const totalWeight = airdrops.reduce((sum, airdrop) => sum + airdrop.weight, 0);
    let random = Math.random() * totalWeight;
    for (const airdrop of airdrops) {
        if (random < airdrop.weight) {
            return airdrop;
        }
        random -= airdrop.weight;
    }
}

const handler = async ({ conn, m, usedPrefix, command }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        // Pengecekan pendaftaran
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah *${usedPrefix}daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        const currentTime = new Date().getTime();

        if (user.lastAirdrop && (currentTime - user.lastAirdrop) < cooldownInMs) {
            const remainingTime = cooldownInMs - (currentTime - user.lastAirdrop);
            const remainingMinutes = Math.floor(remainingTime / (60 * 1000));
            const remainingSeconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
            const formattedTime = `${String(remainingMinutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;

            return conn.sendMessage(m.chat.id, `Kamu sudah mengambil airdrop. Tunggu *${formattedTime}* lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const airdrop = getRandomAirdrop();
        const formattedLimit = airdrop.limit.toLocaleString('id-ID');
        const formattedMoney = airdrop.money.toLocaleString('id-ID');
        const formattedPotion = airdrop.potion.toLocaleString('id-ID');
        
        // Inisialisasi properti jika belum ada
        if (typeof user.limit === 'undefined') user.limit = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.potion === 'undefined') user.potion = 0;
        
        user.limit += airdrop.limit;
        user.money += airdrop.money;
        user.potion += airdrop.potion;

        user.lastAirdrop = currentTime;
        await saveDatabase(db);

        const message = `🎁 *Airdrop ${airdrop.type}!*
Kamu mendapatkan Kotak Airdrop *${airdrop.type}*
----------------------------------------
Selamat, kamu mendapatkan *Rewards*:
- Limit: *${formattedLimit}*
- Money: *Rp ${formattedMoney}*
- Potion: *${formattedPotion}*
----------------------------------------`;
        
        await conn.sendMessage(m.chat.id, message, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (error) {
        console.error(`Error in .airdrop command: ${error}`);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
}

handler.help = ['airdrop'];
handler.tags = ['rpg'];
handler.command = ['airdrop'];
handler.register = true;
handler.group = true;

export default handler;