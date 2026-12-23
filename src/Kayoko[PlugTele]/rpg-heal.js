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

const handler = async ({ conn, m, args }) => {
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
        
        // Inisialisasi properti pengguna
        const initialProps = {
            health: 100, armor: 0, potion: 0, herbs: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        const maxHealthByArmorLevel = [100, 500, 550, 600, 650, 700, 750, 900, 1200, 1500, 1700];
        const maxHealLimit = maxHealthByArmorLevel[user.armor] || 100;
        
        if (user.health >= maxHealLimit) {
            return conn.sendMessage(m.chat.id, `😊 Kamu sudah sehat. Health kamu: *${user.health}/${maxHealLimit}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const healthPerPotion = 50;
        const healthPerHerbal = 30;
        
        const itemType = (args[0] || '').toLowerCase();
        let healthPerItem, userItemCount, itemTypeName;
        
        if (itemType === 'potion') {
            healthPerItem = healthPerPotion;
            userItemCount = user.potion;
            itemTypeName = 'Potion';
        } else if (itemType === 'herbal') {
            healthPerItem = healthPerHerbal;
            userItemCount = user.herbs;
            itemTypeName = 'Herbal';
        } else {
            return conn.sendMessage(m.chat.id, `❌ Item tidak ada.\nGunakan:
* /heal potion
* /heal herbal
`.trim(), {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let itemsToUse = parseInt(args[1]) || 1;
        const healthNeeded = maxHealLimit - user.health;
        const itemsNeededToMax = Math.ceil(healthNeeded / healthPerItem);

        if (itemsToUse > userItemCount) {
            itemsToUse = userItemCount;
        }
        if (itemsToUse <= 0) {
            return conn.sendMessage(m.chat.id, `❌ ${itemTypeName} Kamu Tidak Cukup. Kamu Memiliki *${userItemCount}* ${itemTypeName}.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const healthRestored = Math.min(healthPerItem * itemsToUse, healthNeeded);
        
        if (itemType === 'potion') {
            user.potion -= itemsToUse;
        } else if (itemType === 'herbal') {
            user.herbs -= itemsToUse;
        }
        user.health += healthRestored;
        
        await saveDatabase(db);
        
        return conn.sendMessage(m.chat.id, `
✨ Sukses Menggunakan ${itemsToUse} ${itemTypeName}!
❤️ Health dipulihkan: +${healthRestored}
💚 Health sekarang: *${user.health}/${maxHealLimit}*
`.trim(), {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in heal plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['heal'];
handler.tags = ['rpg'];
handler.command = ['heal'];
handler.rpg = true;

export default handler;