import similarity from 'similarity';
import { asahotak } from './game_state.js'; // Mengimpor status game

const threshold = 0.72;

export async function before({ conn, m }) {
    let id = m.chat.id;

    if (!m.reply_to_message || m.reply_to_message.from.id !== conn.user.id || !m.text || !(id in asahotak)) {
        return true;
    }
    
    let soal = asahotak[id];
    let quotedId = m.reply_to_message.message_id;
    let soalId = soal[0].message_id;

    if (quotedId === soalId) {
        let json = soal[1];

        if (m.text.toLowerCase() === json.jawaban.toLowerCase().trim()) {
            global.db.data.users[m.from.id].exp += soal[2];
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
        } else if (similarity(m.text.toLowerCase(), json.jawaban.toLowerCase().trim()) >= threshold) {
            m.reply(`*Dikit lagi!*`);
        } else {
            m.reply(`*Salah!*`);
        }
    }

    return true;
}