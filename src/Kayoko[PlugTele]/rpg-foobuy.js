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

const handler = async ({ conn, m, text, command }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const user = db[userId];
        const args = text.split(' ');
        
        const shopItems = {
            '🍖 Ayambakar': 1200, '🍖 Ikanbakar': 1000, '🍖 Lelebakar': 950, '🍖 Nilabakar': 1100,
            '🍖 Bawalbakar': 1150, '🍖 Udangbakar': 1300, '🍖 Pausbakar': 2000, '🍖 Kepitingbakar': 1600,
            '🍗 Ayamgoreng': 1000, '🥘 Rendang': 1500, '🥩 Steak': 1800, '🥠 Babipanggang': 1700,
            '🍲 Gulaiayam': 1200, '🍜 Oporayam': 1100, '🍞 Roti': 500, '🍣 Sushi': 1400,
            '🍷 Vodka': 3000, '💉 Bandage': 2500, '☘️ Ganja': 5000, '🍺 Soda': 700
        };

        const itemAlias = {};
        for (const name in shopItems) {
            const clean = name.replace(/[\p{Emoji}\uFE0F]/gu, '').trim().toLowerCase();
            itemAlias[clean] = name;
        }

        if (args.length < 2) {
            return conn.sendMessage(m.chat.id, `Contoh penggunaan:\n*/foodbuy ayambakar 3*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const namaInput = args[0].toLowerCase();
        const jumlah = parseInt(args[1]);
        if (isNaN(jumlah) || jumlah <= 0) {
            return conn.sendMessage(m.chat.id, 'Jumlah harus berupa angka dan lebih dari 0.', {
                reply_to_message_id: m.message_id
            });
        }

        const namaItem = itemAlias[namaInput];
        if (!namaItem) {
            return conn.sendMessage(m.chat.id, 'Item tidak ditemukan di toko. Ketik */foodshop* untuk melihat daftar item.', {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const harga = shopItems[namaItem];
        const totalHarga = harga * jumlah;

        if (user.money < totalHarga) {
            return conn.sendMessage(m.chat.id, `Uangmu tidak cukup. Butuh ${totalHarga.toLocaleString('id-ID')} money.`, {
                reply_to_message_id: m.message_id
            });
        }

        const properti = namaInput;
        user.money -= totalHarga;
        user[properti] = (user[properti] || 0) + jumlah;

        await saveDatabase(db);

        return conn.sendMessage(m.chat.id, `Kamu berhasil membeli ${jumlah} ${namaItem} seharga ${totalHarga.toLocaleString('id-ID')} money.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } catch (e) {
        console.error('Error in foodbuy plugin:', e);
        return conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['foodbuy <item> <jumlah>'];
handler.tags = ['rpg'];
handler.command = ['foodbuy'];
handler.register = true;

export default handler;