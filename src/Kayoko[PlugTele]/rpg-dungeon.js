import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (30 menit)
const cooldownMs = 1800000;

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

// Fungsi untuk mengonversi milidetik ke string waktu
function clockString(ms) {
    let d = Math.floor(ms / 86400000);
    let h = Math.floor(ms / 3600000) % 24;
    let m = Math.floor(ms / 60000) % 60;
    let s = Math.floor(ms / 1000) % 60;
    let parts = [];
    if (d > 0) parts.push(`${d} hari`);
    if (h > 0) parts.push(`${h} jam`);
    if (m > 0) parts.push(`${m} menit`);
    if (s > 0) parts.push(`${s} detik`);
    return parts.join(' ');
}

// Objek konfigurasi untuk setiap level dungeon
const dungeonConfig = {
    easy: {
        level: 10, armor: 1, sword: 1, health: 90,
        rewards: { exp: [0, 1000], money: [0, 50000], healthLoss: [0, 20],
                   armorDuraLoss: [0, 40], swordDuraLoss: [0, 40], potion: [0, 10],
                   string: [0, 10], iron: [0, 10], damage: [0, 2000], uncommon: [0, 10] },
        armorName: 'Leather Armor', swordName: 'Wooden Sword'
    },
    normal: {
        level: 20, armor: 2, sword: 2, health: 150,
        rewards: { exp: [0, 1000], money: [0, 100000], healthLoss: [0, 20],
                   armorDuraLoss: [0, 40], swordDuraLoss: [0, 40], potion: [0, 10],
                   string: [0, 10], iron: [0, 10], damage: [0, 2000], uncommon: [0, 10] },
        armorName: 'Iron Armor', swordName: 'Iron Sword'
    },
    hard: {
        level: 30, armor: 3, sword: 3, health: 300,
        rewards: { exp: [0, 60000], money: [0, 300000], healthLoss: [0, 99],
                   armorDuraLoss: [0, 50], swordDuraLoss: [0, 50], potion: [0, 10],
                   string: [0, 20], iron: [0, 20], damage: [0, 2000], uncommon: [0, 20] },
        armorName: 'Gold Armor', swordName: 'Gold Sword'
    },
    extreme: {
        level: 40, armor: 4, sword: 4, health: 350,
        rewards: { exp: [0, 70000], money: [0, 1000000], healthLoss: [0, 99],
                   armorDuraLoss: [0, 50], swordDuraLoss: [0, 50], potion: [0, 20],
                   string: [0, 30], iron: [0, 20], damage: [0, 2000], uncommon: [0, 20] },
        armorName: 'Diamond Armor', swordName: 'Diamond Sword'
    },
    bos: {
        level: 100, armor: 5, sword: 5, health: 600,
        rewards: { exp: [0, 80000], money: [0, 4000000], healthLoss: [0, 120],
                   armorDuraLoss: [0, 70], swordDuraLoss: [0, 50], potion: [0, 30],
                   string: [0, 40], iron: [0, 30], damage: [0, 2000], uncommon: [0, 20] },
        armorName: 'Netherite Armor', swordName: 'Netherite Sword'
    },
    abyss: {
        level: 150, armor: 6, sword: 6, health: 800,
        rewards: { exp: [0, 90000], money: [0, 6000000], healthLoss: [0, 120],
                   armorDuraLoss: [0, 80], swordDuraLoss: [0, 60], potion: [0, 35],
                   string: [0, 50], iron: [0, 60], damage: [0, 2000], uncommon: [0, 20] },
        armorName: 'Dragonplate Armor', swordName: 'Shadowbane Sword'
    },
    king: {
        level: 180, armor: 7, sword: 7, health: 1000,
        rewards: { exp: [0, 90000], money: [0, 7000000], healthLoss: [0, 120],
                   armorDuraLoss: [0, 80], swordDuraLoss: [0, 60], potion: [0, 35],
                   string: [0, 50], iron: [0, 60], damage: [0, 2000], uncommon: [0, 20] },
        armorName: 'Celestial Armor', swordName: 'Stormbringer Sword'
    },
    emperor: {
        level: 250, armor: 8, sword: 8, health: 1200,
        rewards: { exp: [0, 100000], money: [0, 8000000], healthLoss: [0, 200],
                   armorDuraLoss: [0, 600], swordDuraLoss: [0, 60], potion: [0, 30],
                   string: [0, 190], iron: [0, 500], damage: [0, 3000], uncommon: [0, 60] },
        armorName: 'Stormbringer Armor', swordName: 'Excalibur Sword'
    },
    demigod: {
        level: 500, armor: 8, sword: 8, health: 1300,
        rewards: { exp: [0, 100000], money: [0, 9000000], healthLoss: [0, 200],
                   armorDuraLoss: [0, 600], swordDuraLoss: [0, 60], potion: [0, 30],
                   string: [0, 190], iron: [0, 500], damage: [0, 3000], uncommon: [0, 60] },
        armorName: 'Stormbringer Armor', swordName: 'Excalibur Sword'
    },
    god: {
        level: 1000, armor: 8, sword: 8, health: 1400,
        rewards: { exp: [0, 300000], money: [0, 10000000], healthLoss: [0, 200],
                   armorDuraLoss: [0, 600], swordDuraLoss: [0, 60], potion: [0, 30],
                   string: [0, 190], iron: [0, 500], damage: [0, 3000], uncommon: [0, 60] },
        armorName: 'Stormbringer Armor', swordName: 'Excalibur Sword'
    }
};

const handler = async ({ conn, m, args, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();
        const fullText = (m.text || '').split(' ');
        const type = (args[0] || '').toLowerCase();
        
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        const currentTime = new Date().getTime();
        const lastDungeonTime = user.lastdungeon || 0;

        // Inisialisasi properti pengguna jika belum ada
        const userProps = ['level', 'armor', 'sword', 'health', 'armordurability', 'sworddurability', 'money', 'exp', 'potion', 'string', 'iron', 'damage', 'uncommon', 'lastdungeon'];
        userProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });

        if (!dungeonConfig[type]) {
            const menu = `*Level dungeon yang tersedia untuk kamu:*\n\n` +
                         Object.entries(dungeonConfig).map(([key, val]) => `*/dungeon ${key}*\n╰╼ Level: *_${val.level}_*`).join('\n\n');
            
            return conn.sendMessage(m.chat.id, menu, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const config = dungeonConfig[type];

        if (user.level < config.level) {
            return conn.sendMessage(m.chat.id, `Kamu membutuhkan *Level ${config.level}* untuk bermain dungeon *${type}*\nLevel Kamu: *${user.level}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (currentTime - lastDungeonTime < cooldownMs) {
            const remainingTime = cooldownMs - (currentTime - lastDungeonTime);
            return conn.sendMessage(m.chat.id, `Kamu sudah lelah untuk bermain Dungeon *Level ${type}*\nTunggu selama *${clockString(remainingTime)}* lagi`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        if (user.armor < config.armor || user.sword < config.sword) {
            return conn.sendMessage(m.chat.id, `Kamu belum cukup kuat untuk bermain di Dungeon level ${type}, karena belum memiliki *🧥${config.armorName}* dan *🗡️${config.swordName}*\nSilahkan buy/craft terlebih dahulu.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (user.health < config.health) {
            return conn.sendMessage(m.chat.id, `Darah kamu kurang dari *${config.health} ❤️* untuk bermain dungeon *Level ${type}*. Silahkan isi darah terlebih dahulu\nKetik: */heal*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        if (user.armordurability < 99 || user.sworddurability < 99) {
            return conn.sendMessage(m.chat.id, `Durability equipmentmu kurang dari *99🛡️*, silahkan repair terlebih dahulu,\nKetik */repair*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        // Memulai simulasi dungeon
        await conn.sendMessage(m.chat.id, 'Memasuki dungeon...', { reply_to_message_id: m.message_id });
        
        const rewardText = `Darah kamu berkurang *-${config.rewards.healthLoss[1]}❤️*, dan equipment durabilitymu berkurang *-${config.rewards.swordDuraLoss[1]}🛡️* dan *-${config.rewards.armorDuraLoss[1]}🛡️* setelah mengalahkan monster di Dungeon level ${type}.
            
_*Hadiah yang kamu dapatkan*_
            
🥤 = [ *${Math.floor(Math.random() * (config.rewards.potion[1] - config.rewards.potion[0] + 1)) + config.rewards.potion[0]}* ] Potion
📦 = [ *${Math.floor(Math.random() * (config.rewards.uncommon[1] - config.rewards.uncommon[0] + 1)) + config.rewards.uncommon[0]}* ] Uncommon
🕸️ = [ *${Math.floor(Math.random() * (config.rewards.string[1] - config.rewards.string[0] + 1)) + config.rewards.string[0]}* ] String
⚙️ = [ *${Math.floor(Math.random() * (config.rewards.iron[1] - config.rewards.iron[0] + 1)) + config.rewards.iron[0]}* ] Iron
💰 = [ *${Math.floor(Math.random() * (config.rewards.money[1] - config.rewards.money[0] + 1)) + config.rewards.money[0]}* ] Money
🧪 = [ *${Math.floor(Math.random() * (config.rewards.exp[1] - config.rewards.exp[0] + 1)) + config.rewards.exp[0]}* ] Exp

_*Segera pulihkan kondisimu, dan mulai bermain dungeon kembali.*_`;

        user.exp += Math.floor(Math.random() * (config.rewards.exp[1] - config.rewards.exp[0] + 1)) + config.rewards.exp[0];
        user.money += Math.floor(Math.random() * (config.rewards.money[1] - config.rewards.money[0] + 1)) + config.rewards.money[0];
        user.health -= Math.floor(Math.random() * (config.rewards.healthLoss[1] - config.rewards.healthLoss[0] + 1)) + config.rewards.healthLoss[0];
        user.armordurability -= Math.floor(Math.random() * (config.rewards.armorDuraLoss[1] - config.rewards.armorDuraLoss[0] + 1)) + config.rewards.armorDuraLoss[0];
        user.sworddurability -= Math.floor(Math.random() * (config.rewards.swordDuraLoss[1] - config.rewards.swordDuraLoss[0] + 1)) + config.rewards.swordDuraLoss[0];
        user.potion += Math.floor(Math.random() * (config.rewards.potion[1] - config.rewards.potion[0] + 1)) + config.rewards.potion[0];
        user.string += Math.floor(Math.random() * (config.rewards.string[1] - config.rewards.string[0] + 1)) + config.rewards.string[0];
        user.iron += Math.floor(Math.random() * (config.rewards.iron[1] - config.rewards.iron[0] + 1)) + config.rewards.iron[0];
        user.damage += Math.floor(Math.random() * (config.rewards.damage[1] - config.rewards.damage[0] + 1)) + config.rewards.damage[0];
        user.uncommon += Math.floor(Math.random() * (config.rewards.uncommon[1] - config.rewards.uncommon[0] + 1)) + config.rewards.uncommon[0];
        user.lastdungeon = currentTime;

        await saveDatabase(db);
        
        // Mengirim hasil dungeon
        await conn.sendMessage(m.chat.id, rewardText, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
        
    } catch (e) {
        console.error("Error in dungeon plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['dungeon'];
handler.tags = ['rpg'];
handler.command = ['dungeon'];
handler.rpg = true;

export default handler;