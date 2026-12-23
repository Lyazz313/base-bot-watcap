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

function getForestRewards() {
    return {
        wood: Math.floor(Math.random() * 1901) + 100,
        fruits: Math.floor(Math.random() * 46),
        mushrooms: Math.floor(Math.random() * 46),
        exp: Math.floor(Math.random() * 46),
        gold: Math.floor(Math.random() * 46),
        rock: Math.floor(Math.random() * 46),
        herbs: Math.floor(Math.random() * 15),
        crystal: Math.floor(Math.random() * 31),
        diamond: Math.floor(Math.random() * 31),
        feathers: Math.floor(Math.random() * 46)
    };
}

function getMountainRewards() {
    let rewards = {
        wood: Math.floor(Math.random() * 500) + 200,
        fruits: Math.floor(Math.random() * 400) + 100,
        mushrooms: Math.floor(Math.random() * 400) + 100,
        exp: Math.floor(Math.random() * 500) + 100,
        gold: Math.floor(Math.random() * 400) + 100,
        rock: Math.floor(Math.random() * 300) + 100,
        herbs: Math.floor(Math.random() * 44) + 10,
        crystal: Math.floor(Math.random() * 101) + 50,
        diamond: Math.floor(Math.random() * 101) + 50,
        feathers: Math.floor(Math.random() * 46)
    };
    return rewards;
}

function getTreasureIslandRewards() {
    let rewards = {
        wood: Math.floor(Math.random() * 1000) + 500,
        fruits: Math.floor(Math.random() * 800) + 200,
        mushrooms: Math.floor(Math.random() * 800) + 200,
        exp: Math.floor(Math.random() * 1000) + 500,
        gold: Math.floor(Math.random() * 800) + 200,
        rock: Math.floor(Math.random() * 600) + 300,
        herbs: Math.floor(Math.random() * 40) + 20,
        crystal: Math.floor(Math.random() * 251) + 50,
        diamond: Math.floor(Math.random() * 251) + 50,
        feathers: Math.floor(Math.random() * 46)
    };
    return rewards;
}

function formatTime(ms) {
    let d = Math.floor(ms / 86400000);
    let h = Math.floor(ms / 3600000) % 24;
    let m = Math.floor(ms / 60000) % 60;
    let s = Math.floor(ms / 1000) % 60;

    let parts = [];
    if (d > 0) parts.push(`${d} Hari`);
    if (h > 0) parts.push(`${h} Jam`);
    if (m > 0) parts.push(`${m} Menit`);
    if (s > 0) parts.push(`${s} Detik`);
    return parts.join(' ');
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
        const currentTime = new Date().getTime();

        const initialProps = {
            stamina: 0, lastExploring: 0, wood: 0, fruits: 0, mushrooms: 0, exp: 0, gold: 0, rock: 0,
            herbs: 0, diamond: 0, crystal: 0, feathers: 0, money: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        const type = (args[0] || '').toLowerCase();
        
        if (!type || (type !== '1' && type !== '2' && type !== '3')) {
            const menu = `🌍 *Pilih Destinasi Menjelajah* 🌍\n\n` +
                         `1️⃣ *Hutan Ajaib*\n- Gratis\n\n` +
                         `2️⃣ *Pegunungan Himalaya*\n- 💵 Biaya 5 Juta Money\n\n` +
                         `3️⃣ *Pulau Harta Karun*\n- 💵 Biaya 10 Juta Money\n\n` +
                         `💡 Contoh: */menjelajah 1*`;
            return conn.sendMessage(m.chat.id, menu, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (user.stamina < 15) {
            return conn.sendMessage(m.chat.id, `⚠️ *Stamina Anda Tidak Cukup* ⚠️\n\nIsi stamina Anda dengan */eat*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (currentTime - user.lastExploring < cooldownMs) {
            const remainingTime = cooldownMs - (currentTime - user.lastExploring);
            const timers = formatTime(remainingTime);
            return conn.sendMessage(m.chat.id, `😩 *Anda Masih Kelelahan* 😩\n\nHarap tunggu *${timers}* lagi sebelum Anda dapat menjelajah lagi!`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let destination, cost, rewards, rewardFunc;
        if (type === '1') {
            destination = "Hutan Ajaib 🌲";
            cost = 0;
            rewards = getForestRewards();
        } else if (type === '2') {
            destination = "Pegunungan Himalaya 🏔️";
            cost = 5000000;
            rewards = getMountainRewards();
        } else if (type === '3') {
            destination = "Pulau Harta Karun 🏝️";
            cost = 10000000;
            rewards = getTreasureIslandRewards();
        }
        
        if (user.money < cost) {
            return conn.sendMessage(m.chat.id, `💸 *Uang Anda Tidak Cukup* 💸\n\nAnda membutuhkan *Rp${cost.toLocaleString('id-ID')}* untuk menjelajah ke ${destination}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (cost > 0) user.money -= cost;

        user.wood += rewards.wood;
        user.fruits += rewards.fruits;
        user.mushrooms += rewards.mushrooms;
        user.exp += rewards.exp;
        user.gold += rewards.gold;
        user.rock += rewards.rock;
        user.herbs += rewards.herbs;
        user.diamond += rewards.diamond;
        user.crystal += rewards.crystal;
        user.feathers += rewards.feathers;
        user.stamina -= 15;
        user.lastExploring = currentTime;
        await saveDatabase(db);
        
        const explorerName = user.name || m.from.first_name || 'Pengguna';
        let resultMessage = 
            `🎉 *Petualangan ${explorerName} di ${destination} Berhasil!* 🎉\n\n` +
            `🪵 *Wood*: ${rewards.wood.toLocaleString('id-ID')}\n` +
            `🍯 *Madu*: ${rewards.fruits.toLocaleString('id-ID')}\n` +
            `🍄 *Jamur*: ${rewards.mushrooms.toLocaleString('id-ID')}\n` +
            `✉️ *Exp*: ${rewards.exp.toLocaleString('id-ID')}\n` +
            `🪙 *Emas*: ${rewards.gold.toLocaleString('id-ID')}\n` +
            `🪨 *Rock*: ${rewards.rock.toLocaleString('id-ID')}\n` +
            `🌿 *Herbal*: ${rewards.herbs.toLocaleString('id-ID')}\n` +
            `💎 *Diamond*: ${rewards.diamond.toLocaleString('id-ID')}\n` +
            `🧊 *Kristal*: ${rewards.crystal.toLocaleString('id-ID')}\n` +
            `🪶 *Bulu*: ${rewards.feathers.toLocaleString('id-ID')}\n\n` +
            `🔥 *Stamina Anda Berkurang -15* 🔥`;
        
        conn.sendMessage(m.chat.id, resultMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (error) {
        console.error("Error in menjelajah plugin:", error);
        conn.sendMessage(m.chat.id, '⚠️ Terjadi kesalahan saat mencoba menjelajah. Silakan coba lagi nanti.', {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }
};

handler.help = ['menjelajah'];
handler.tags = ['rpg'];
handler.command = ['menjelajah'];
handler.rpg = true;

export default handler;