import fs from 'fs/promises';
import path from 'path';

// Path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Fungsi pembantu untuk memuat database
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

// Fungsi pembantu untuk menyimpan database
async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

// Fungsi pembantu untuk memilih angka acak
function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

const handler = async ({ conn, m, args }) => {
    try {
        const db = await loadDatabase();
        const userId = m.from.id.toString();
        
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, "Kamu belum terdaftar di sistem RPG. Ketik /daftar untuk mendaftar.", {
                reply_to_message_id: m.message_id
            });
        }
        
        let user = db[userId];
        
        if (!args[0]) {
            return conn.sendMessage(m.chat.id, `Pilih Jumlah Uang yang Ingin Kamu Taruhkan:`, {
                reply_to_message_id: m.message_id,
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '10.000 IDR', callback_data: `judi|10000` }, { text: '20.000 IDR', callback_data: `judi|20000` }],
                        [{ text: '50.000 IDR', callback_data: `judi|50000` }, { text: '100.000 IDR', callback_data: `judi|100000` }],
                        [{ text: '200.000 IDR', callback_data: `judi|200000` }, { text: '500.000 IDR', callback_data: `judi|500000` }],
                        [{ text: 'Semua Saldo', callback_data: `judi|all` }]
                    ]
                }
            });
        }
    } catch (e) {
        console.error("Error in judi handler:", e);
        conn.sendMessage(m.chat.id, 'Terjadi kesalahan teknis, coba lagi nanti.', { reply_to_message_id: m.message_id });
    }
};

handler.callback = async ({ conn, callback_query, m, args }) => {
    const [command, amountStr] = callback_query.data.split('|');
    const userId = m.from.id.toString();
    
    await conn.answerCallbackQuery(callback_query.id);

    try {
        const db = await loadDatabase();
        const user = db[userId];
        
        if (!user || !user.registered) {
            return conn.sendMessage(m.chat.id, "Kamu belum terdaftar di sistem RPG.", { reply_to_message_id: m.message_id });
        }

        let count;
        if (amountStr === 'all') {
            count = user.money;
        } else {
            count = parseInt(amountStr);
        }
        
        if (user.money < count) {
            return conn.sendMessage(m.chat.id, `Uang kamu tidak cukup! Saldo saat ini: ${user.money.toLocaleString()} IDR`, { reply_to_message_id: m.message_id });
        }
        
        const bot = getRandomInt(0, 100);
        const kamu = getRandomInt(0, 100);
        let status = 'Kalah';
        let hasil;

        if (kamu > bot) {
            user.money += count * 2;
            status = 'Menang';
            hasil = `🎉 Menang *+${(count * 2).toLocaleString()}* IDR`;
        } else if (kamu < bot) {
            user.money -= count;
            status = 'Kalah';
            hasil = `😢 Kalah *-${count.toLocaleString()}* IDR`;
        } else {
            user.money += Math.floor(count / 2);
            status = 'Seri';
            hasil = `⚖️ Seri *+${Math.floor(count / 2).toLocaleString()}* IDR`;
        }

        await saveDatabase(db);
        
        const resultText = `🎲 *Hasil Taruhan*\n\n🤖 Bot: ${bot}\n🙎 Kamu: ${kamu}\n\n📈 Status: *${status}*\n${hasil}\n\n© Ubed Bot`;
        return conn.sendMessage(m.chat.id, resultText, { reply_to_message_id: m.message_id });

    } catch (e) {
        console.error("Error in judi callback:", e);
        conn.sendMessage(m.chat.id, 'Terjadi kesalahan saat memproses judi.', { reply_to_message_id: m.message_id });
    }
};

export default handler;

handler.help = ['judi'];
handler.tags = ['rpg'];
handler.command = ["judi", "bet"];