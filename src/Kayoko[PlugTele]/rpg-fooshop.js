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

        const shopItems = {
            '🍖 Ayambakar': 1200, '🍖 Ikanbakar': 1000, '🍖 Lelebakar': 950, '🍖 Nilabakar': 1100,
            '🍖 Bawalbakar': 1150, '🍖 Udangbakar': 1300, '🍖 Pausbakar': 2000, '🍖 Kepitingbakar': 1600,
            '🍗 Ayamgoreng': 1000, '🥘 Rendang': 1500, '🥩 Steak': 1800, '🥠 Babipanggang': 1700,
            '🍲 Gulaiayam': 1200, '🍜 Oporayam': 1100, '🍞 Roti': 500, '🍣 Sushi': 1400,
            '🍷 Vodka': 3000, '💉 Bandage': 2500, '☘️ Ganja': 5000, '🍺 Soda': 700
        };

        let teks = `╭───〔  *FOOD & HEALING SHOP* 〕───⬣\n`;
        for (const [name, price] of Object.entries(shopItems)) {
            teks += `│ ${name} : ${price.toLocaleString('id-ID')} money\n`;
        }
        teks += `╰── Ketik */foodbuy <item> <jumlah>* untuk membeli.`;

        return conn.sendMessage(m.chat.id, teks, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } catch (e) {
        console.error('Error in foodshop plugin:', e);
        return conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['foodshop'];
handler.tags = ['rpg'];
handler.command = ['foodshop'];
handler.register = true;

export default handler;