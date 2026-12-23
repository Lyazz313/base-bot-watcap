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

const handler = async ({ conn, m, usedPrefix, command }) => {
    const userId = m.from.id.toString();
    const db = await loadDatabase();
    
    if (!db[userId] || !db[userId].registered) {
        return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah *${usedPrefix}daftar nama.umur*.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    const user = db[userId];
    
    // Memastikan semua properti yang dibutuhkan ada, jika tidak, diinisialisasi ke 0
    const itemProps = [
        'ayambakar', 'ikanbakar', 'lelebakar', 'nilabakar', 'bawalbakar', 'udangbakar', 'pausbakar', 
        'kepitingbakar', 'ayamgoreng', 'rendang', 'steak', 'babipanggang', 'gulaiayam', 'oporayam',
        'roti', 'sushi', 'vodka', 'bandage', 'ganja', 'soda'
    ];
    itemProps.forEach(prop => {
        if (typeof user[prop] === 'undefined') user[prop] = 0;
    });

    const list = `╭───────────────
│⬡ 🍖 *Ayambakar* : ${user.ayambakar}
│⬡ 🍖 *Ikanbakar* : ${user.ikanbakar}
│⬡ 🍖 *Lelebakar* : ${user.lelebakar}
│⬡ 🍖 *Nilabakar* : ${user.nilabakar}
│⬡ 🍖 *Bawalbakar* : ${user.bawalbakar}
│⬡ 🍖 *Udangbakar* : ${user.udangbakar}
│⬡ 🍖 *Pausbakar* : ${user.pausbakar}
│⬡ 🍖 *Kepitingbakar* : ${user.kepitingbakar}
│⬡ 🍗 *Ayamgoreng* : ${user.ayamgoreng}
│⬡ 🥘 *Rendang* : ${user.rendang}
│⬡ 🥩 *Steak* : ${user.steak}
│⬡ 🥠 *Babipanggang* : ${user.babipanggang}
│⬡ 🍲 *Gulaiayam* : ${user.gulaiayam}
│⬡ 🍜 *Oporayam* : ${user.oporayam}
│⬡ 🍞 *Roti* : ${user.roti}
│⬡ 🍣 *Sushi* : ${user.sushi}
│⬡ 🍷 *Vodka* : ${user.vodka}
│⬡ 💉 *Bandage* : ${user.bandage}
│⬡ ☘️ *Ganja* : ${user.ganja}
│⬡ 🍺 *Soda* : ${user.soda}
╰───────────────`;

    conn.sendMessage(m.chat.id, list, {
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
    });
};

handler.help = ['kulkas'];
handler.command = ['kulkas'];
handler.tags = ['rpg'];
handler.register = true;

export default handler;