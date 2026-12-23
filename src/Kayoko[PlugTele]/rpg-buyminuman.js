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

const drinks = {
    aqua: { name: "🥤 Aqua", price: 300 },
    tehpucuk: { name: "🧃 Teh Pucuk", price: 500 },
    leminerale: { name: "🥤 Le Minerale", price: 400 },
    floridina: { name: "🧃 Floridina", price: 600 },
    ultramilk: { name: "🥛 Ultra Milk", price: 1000 },
    buavita: { name: "🧃 Buavita", price: 1100 },
    bearbrand: { name: "🧃 Bear Brand", price: 1200 },
    hydrococo: { name: "🧃 Hydro Coco", price: 900 },
    indomilk: { name: "🥛 Indomilk", price: 950 },
    youc1000: { name: "🧃 You C1000", price: 1300 }
};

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
        if (typeof user.money === 'undefined') user.money = 0;
        await saveDatabase(db);

        const item = (args[0] || '').toLowerCase();
        const count = Math.max(1, parseInt(args[1]) || 1);

        if (!item) {
            let menu = '*🥤 MENU MINUMAN RPG:*\n\n' +
                Object.values(drinks)
                    .map(drink => `${drink.name} - Rp${drink.price.toLocaleString('id-ID')}`)
                    .join('\n') +
                `\n\nGunakan perintah: */buyminuman <nama_minuman> <jumlah>*\nContoh: */buyminuman aqua 2*`;
            
            return conn.sendMessage(m.chat.id, menu, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const drink = drinks[item];
        if (!drink) {
            return conn.sendMessage(m.chat.id, `⚠️ Minuman *${item}* tidak tersedia!\nKetik */buyminuman* untuk melihat daftar.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let total = drink.price * count;
        if (user.money < total) {
            return conn.sendMessage(m.chat.id, `💸 Uang kamu tidak cukup untuk beli ${count} ${drink.name}.\n💰 Uangmu: Rp${user.money.toLocaleString('id-ID')}\n💰 Total: Rp${total.toLocaleString('id-ID')}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        user.money -= total;
        user[item] = (user[item] || 0) + count;
        await saveDatabase(db);

        conn.sendMessage(m.chat.id, `✅ Kamu berhasil membeli *${count} ${drink.name}* seharga *Rp${total.toLocaleString('id-ID')}*\nGunakan dengan */minum ${item}* untuk mengurangi dehidrasi kamu.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in buyminuman plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat membeli minuman: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['buyminuman [item] [jumlah]'];
handler.tags = ['rpg'];
handler.command = ['buyminuman'];
handler.rpg = true;
handler.register = true;

export default handler;