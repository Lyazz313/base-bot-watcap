import fs from 'fs/promises';
import path from 'path';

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
    aqua: { name: "🥤 Aqua", restore: 20 },
    tehpucuk: { name: "🧃 Teh Pucuk", restore: 25 },
    leminerale: { name: "🥤 Le Minerale", restore: 22 },
    floridina: { name: "🧃 Floridina", restore: 30 },
    ultramilk: { name: "🥛 Ultra Milk", restore: 35 },
    buavita: { name: "🧃 Buavita", restore: 40 },
    bearbrand: { name: "🧃 Bear Brand", restore: 45 },
    hydrococo: { name: "🧃 Hydro Coco", restore: 30 },
    indomilk: { name: "🥛 Indomilk", restore: 33 },
    youc1000: { name: "🧃 You C1000", restore: 50 }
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
        
        // Inisialisasi properti pengguna
        if (typeof user.dehidrasi !== 'number' || isNaN(user.dehidrasi)) user.dehidrasi = 0;
        for (const item in drinks) {
            if (typeof user[item] === 'undefined') user[item] = 0;
        }
        await saveDatabase(db);
        
        const item = (args[0] || '').toLowerCase();
        const count = Math.max(1, parseInt(args[1]) || 1);

        if (!(item in drinks)) {
            let list = `🔰 *MINUMAN YANG TERSEDIA*\n\n`;
            list += Object.entries(drinks)
                .map(([key, val]) => {
                    let owned = user[key] || 0;
                    return `⬡ ${val.name} - Kurangi ${val.restore}% dehidrasi | Kamu punya: *${owned}*`;
                })
                .join('\n');

            list += `\n\nGunakan: */${command} [item] [jumlah]*\nContoh: */${command} aqua 1*`;

            return conn.sendMessage(m.chat.id, list, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if ((user[item] || 0) < count) {
            return conn.sendMessage(m.chat.id, `⚠️ Kamu tidak memiliki cukup ${drinks[item].name}. Kamu punya: *${user[item] || 0}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const restore = drinks[item].restore * count;
        const before = user.dehidrasi;
        user.dehidrasi = Math.max(0, user.dehidrasi - restore);
        user[item] -= count;
        await saveDatabase(db);

        conn.sendMessage(m.chat.id, `✅ Kamu minum *${count} ${drinks[item].name}*\n💧 Dehidrasi: *${before}%* ➜ *${user.dehidrasi}%* (-${restore}%)\n📦 Sisa: *${user[item] || 0}* ${drinks[item].name}`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in minum plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['minum [item] [jumlah]'];
handler.tags = ['rpg'];
handler.command = ['minum'];
handler.rpg = true;

export default handler;