import fs from 'fs/promises';
import path from 'path';
import similarity from 'similarity';
import { asahotak } from './game_state.js';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const threshold = 0.72;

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

export const handler = async ({ conn, m, args }) => {
    let id = m.chat.id;

    if (!(id in asahotak)) {
        return conn.sendMessage(m.chat.id, "Tidak ada soal Asah Otak yang sedang aktif di chat ini.", {
            reply_to_message_id: m.message_id
        });
    }

    if (!args.length) {
        return conn.sendMessage(m.chat.id, "Mohon berikan jawabanmu, Senpai.", {
            reply_to_message_id: m.message_id
        });
    }

    const userAnswer = args.join(' ').toLowerCase().trim();
    let soal = asahotak[id];
    let json = soal[1];

    if (userAnswer === json.jawaban.toLowerCase().trim()) {
        try {
            const userId = m.from.id.toString();
            const db = await loadDatabase();

            if (!db[userId] || !db[userId].registered) {
                return conn.sendMessage(m.chat.id, "Kamu belum terdaftar di sistem RPG. Ketik /daftar untuk mendaftar.", {
                    reply_to_message_id: m.message_id
                });
            }
            
            db[userId].exp = (db[userId].exp || 0) + soal[2];
            
            await saveDatabase(db);

            let buttonsCorrect = [
                [{ text: 'Asah Otak', callback_data: `asahotak` }]
            ];
            await conn.sendMessage(id, `*🎉 Benar! 🎉*\n+${soal[2]} XP`, {
                reply_to_message_id: m.message_id,
                reply_markup: {
                    inline_keyboard: buttonsCorrect
                }
            });
            clearTimeout(soal[3]);
            delete asahotak[id];

        } catch (error) {
            console.error("Error dalam proses menjawab game:", error);
            conn.sendMessage(m.chat.id, "Maaf, terjadi kesalahan teknis saat menyimpan data. Coba lagi nanti.", {
                reply_to_message_id: m.message_id
            });
        }
    } else if (similarity(userAnswer, json.jawaban.toLowerCase().trim()) >= threshold) {
        conn.sendMessage(m.chat.id, `*Dikit lagi!*`, {
            reply_to_message_id: m.message_id
        });
    } else {
        conn.sendMessage(m.chat.id, `*Salah!*`, {
            reply_to_message_id: m.message_id
        });
    }
};

export default handler;

handler.command = ["aoa"];
handler.help = ["aoa <jawaban>"];
handler.tags = ["game"];