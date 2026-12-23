import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldown = 600000; // 10 menit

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

let handler = async ({ conn, m, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah *${usedPrefix}daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        let now = new Date().getTime();
        let remainingTime = cooldown - (now - (user.lastadventure || 0));

        if ((user.health || 0) < 80) {
            return conn.sendMessage(m.chat.id, 
                `Kesehatan kamu kurang dari 80% dan tidak bisa berpetualang.\nGunakan */heal* jika kamu memiliki potion, atau beli dengan */foodbuy potion 1*.`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        if (remainingTime > 0) {
            let timeLeft = formatTime(remainingTime);
            return conn.sendMessage(m.chat.id, 
                `Kamu sudah berpetualang. Tunggu *🕐${timeLeft}* lagi untuk bisa berpetualang kembali.`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        let rewards = calculateRewards();
        let rewardText = `*[ Selesai Adventure ]*\n\n`;
        let userName = m.from.first_name || 'Pengguna';
        rewardText += `_${userName}_\n\nAnda membawa pulang:`;

        for (let item in rewards) {
            if (rewards[item]) {
                if (item === 'money') {
                    if (typeof user.money === 'undefined') user.money = 0;
                    user.money += rewards[item];
                    rewardText += `\n💰 *Money:* ${rewards[item].toLocaleString('id-ID')}`;
                } else {
                    if (typeof user[item] === 'undefined') user[item] = 0;
                    user[item] += rewards[item];
                    rewardText += `\n${getEmojiForReward(item)} *${capitalizeFirstLetter(item)}:* ${rewards[item]}`;
                }
            }
        }
        
        // Menambah exp jika belum ada
        if (typeof user.exp === 'undefined') user.exp = 0;
        user.exp += rewards.exp;
        
        const healthLost = getRandomValue(20, 100);
        if (typeof user.health === 'undefined') user.health = 100;
        user.health -= healthLost;
        
        // Simpan perubahan ke database
        user.lastadventure = now;
        await saveDatabase(db);
        
        rewardText += `\n\nHealth kamu berkurang sebanyak ${healthLost}.\nTotal Health saat ini: *${user.health}*`;
        
        conn.sendMessage(m.chat.id, rewardText.trim(), {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (error) {
        console.error(`Error in .airdrop command: ${error}`);
        conn.sendMessage(m.chat.id, 'Terjadi kesalahan saat memproses perintah. Silakan coba lagi.', {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['adventure'];
handler.tags = ['rpg'];
handler.command = ['adventure', 'adv', 'adven', 'berpetualang'];
handler.register = true;
handler.rpg = true;

export default handler;

// Fungsi untuk menghitung hadiah adventure
function calculateRewards() {
    return {
        money: getRandomValue(500000, 1000000),
        exp: getRandomValue(100, 500),
        potion: getRandomValue(0, 2),
        common: getRandomValue(1, 5),
        uncommon: getRandomValue(1, 3),
        mythic: getRandomValue(0, 2),
        legendary: getRandomValue(0, 1),
    };
}

// Fungsi untuk mendapatkan nilai random
function getRandomValue(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Fungsi untuk mendapatkan emoji berdasarkan reward
function getEmojiForReward(item) {
    const emojis = {
        exp: '⭐',
        potion: '🍷',
        common: '📦',
        uncommon: '🎁',
        mythic: '🔮',
        legendary: '🏆',
    };
    return emojis[item] || '';
}

// Fungsi untuk kapitalisasi kata pertama
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

// Fungsi untuk format waktu (HH:MM:SS)
function formatTime(ms) {
    let totalSeconds = Math.floor(ms / 1000);
    let hours = Math.floor(totalSeconds / 3600);
    let minutes = Math.floor((totalSeconds % 3600) / 60);
    let seconds = totalSeconds % 60;
    return [hours, minutes, seconds]
        .map(v => v.toString().padStart(2, '0'))
        .join(':');
}