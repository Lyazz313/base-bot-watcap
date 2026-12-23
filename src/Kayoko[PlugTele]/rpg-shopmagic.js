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

const magicalitemPrices = {
    0: 1500000, 1: 2500000, 2: 3000000, 3: 3500000
};

const Kchat = `
*「 SHOP MAGIC 」*
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰

🎩 Magicalitem: Rp.${magicalitemPrices[0].toLocaleString('id-ID')}
(harga akan naik setiap level)

▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
Gunakan */shop buy magicalitem* untuk membeli.
`.trim();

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
            magicalitem: 0, magicalitemdurability: 0, money: 0, health: 0, stamina: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        const action = (args[0] || '').toLowerCase();
        
        if (action !== 'buy') {
            return conn.sendMessage(m.chat.id, Kchat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
        }
        
        const type = (args[1] || '').toLowerCase();
        const count = parseInt(args[2]) || 1;

        if (type === 'magicalitem') {
            if (user.magicalitem >= 3) {
                return conn.sendMessage(m.chat.id, 'Kamu telah memiliki semua item sihir', { reply_to_message_id: m.message_id });
            }
            
            const buyingPrice = magicalitemPrices[user.magicalitem];
            if (user.money < buyingPrice * count) {
                return conn.sendMessage(m.chat.id, `Uangmu tidak cukup untuk membeli magicalitem seharga *Rp${(buyingPrice * count).toLocaleString('id-ID')}* money`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            }

            user.magicalitem += count;
            user.health += 66 * count;
            user.stamina += 66 * count;
            user.magicalitemdurability = (user.magicalitemdurability || 0) + (50 * count);
            user.money -= buyingPrice * count;
            await saveDatabase(db);
            
            conn.sendMessage(m.chat.id, `Berhasil membeli magicalitem seharga *Rp${(buyingPrice * count).toLocaleString('id-ID')}* money\n\nMendapatkan Buff\nHealth   +${66 * count}\nStamina   +${66 * count}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else {
            return conn.sendMessage(m.chat.id, Kchat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
        }

    } catch (e) {
        console.error("Error in shopmagic plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['shopmagic <buy> magicalitem'];
handler.tags = ['rpg'];
handler.command = ['shopmagic'];
handler.rpg = true;

export default handler;