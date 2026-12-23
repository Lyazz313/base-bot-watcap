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

// Daftar makanan yang tersinkron
const foodItems = {
    nasi: { emoji: '🍚', harga: 100, hp: 10, stamina: 5 },
    roti: { emoji: '🍞', harga: 200, hp: 20, stamina: 8 },
    mie: { emoji: '🍜', harga: 300, hp: 30, stamina: 10 },
    sate: { emoji: '🍢', harga: 500, hp: 50, stamina: 15 },
    burger: { emoji: '🍔', harga: 600, hp: 55, stamina: 20 },
    pizza: { emoji: '🍕', harga: 700, hp: 60, stamina: 25 },
    rendang: { emoji: '🥘', harga: 1000, hp: 100, stamina: 30 },
    steak: { emoji: '🥩', harga: 1500, hp: 120, stamina: 35 },
    ayamgoreng: { emoji: '🍗', harga: 800, hp: 80, stamina: 10 },
    bakso: { emoji: '🍲', harga: 450, hp: 40, stamina: 12 },
    soto: { emoji: '🥣', harga: 550, hp: 50, stamina: 14 },
    ramen: { emoji: '🍜', harga: 650, hp: 65, stamina: 18 },
    kebab: { emoji: '🥙', harga: 750, hp: 70, stamina: 22 },
    kentang: { emoji: '🍟', harga: 250, hp: 20, stamina: 6 },
    eskrim: { emoji: '🍦', harga: 300, hp: 25, stamina: 5 },
    lelebakar: { emoji: '🐟', harga: 900, hp: 90, stamina: 12 },
    ayambakar: { emoji: '🍖', harga: 1200, hp: 100, stamina: 10 },
    ikanbakar: { emoji: '🍖', harga: 1000, hp: 95, stamina: 10 },
    nilabakar: { emoji: '🍖', harga: 1100, hp: 98, stamina: 11 },
    bawalbakar: { emoji: '🍖', harga: 1150, hp: 105, stamina: 13 },
    udangbakar: { emoji: '🍖', harga: 1300, hp: 110, stamina: 14 },
    pausbakar: { emoji: '🍖', harga: 2000, hp: 150, stamina: 20 },
    kepitingbakar: { emoji: '🍖', harga: 1600, hp: 130, stamina: 16 },
    babipanggang: { emoji: '🥠', harga: 1700, hp: 135, stamina: 17 },
    gulaiayam: { emoji: '🍲', harga: 1200, hp: 110, stamina: 12 },
    oporayam: { emoji: '🍜', harga: 1100, hp: 105, stamina: 11 },
    vodka: { emoji: '🍷', harga: 3000, hp: 0, stamina: 0 },
    bandage: { emoji: '💉', harga: 2500, hp: 50, stamina: 0 },
    ganja: { emoji: '☘️', harga: 5000, hp: 0, stamina: 0 },
    soda: { emoji: '🍺', harga: 700, hp: 10, stamina: 2 },
};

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
        
        const staminaMax = 250;
        const type = (args[0] || '').toLowerCase();
        const count = Math.max(parseInt(args[1]) || 1, 1);

        // Inisialisasi properti pengguna
        if (typeof user.stamina === 'undefined') user.stamina = 0;
        for (const item in foodItems) {
            if (typeof user[item] === 'undefined') user[item] = 0;
        }
        await saveDatabase(db);

        if (!type || !(type in foodItems)) {
            let list = `≡ *DAFTAR MAKANAN YANG BISA DIMAKAN 🍽️*\n\n`;
            for (let [item, data] of Object.entries(foodItems)) {
                if (data.stamina > 0) {
                    list += `⬡ ${data.emoji} *${item.charAt(0).toUpperCase() + item.slice(1)}* (${user[item] || 0}) : +${data.stamina} Stamina\n`;
                }
            }
            list += `\n📌 Ketik: */${command} <item> <jumlah>*\nContoh: */${command} ayambakar 2*`;
            return conn.sendMessage(m.chat.id, list, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (user[type] < count) {
            return conn.sendMessage(m.chat.id, `❌ Kamu tidak punya cukup *${type}*. Punya: ${user[type] || 0}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (user.stamina >= staminaMax) {
            return conn.sendMessage(m.chat.id, `⚠️ Stamina kamu sudah penuh (${user.stamina}/${staminaMax})`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let data = foodItems[type];
        let gained = data.stamina * count;

        user[type] -= count;
        user.stamina = Math.min(user.stamina + gained, staminaMax);
        await saveDatabase(db);

        conn.sendMessage(m.chat.id, `🍽️ Kamu makan *${count} ${type}*.\n💪 Stamina sekarang: *${user.stamina}/${staminaMax}* (+${gained})`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in eat plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['eat <item> <jumlah>'];
handler.tags = ['rpg'];
handler.command = ['eat', 'makan'];
handler.rpg = true;

export default handler;