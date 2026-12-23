import axios from 'axios';
import { asahotak } from './game_state.js';

let timeout = 120000;
let poin = 49999;
const wm = "© KMV Bot";

export const handler = async ({ conn, m, usedPrefix }) => {
    let id = m.chat.id;

    if (id in asahotak) {
        return conn.sendMessage(id, `Masih ada soal belum terjawab di chat ini.`, {
            reply_to_message_id: asahotak[id][0].message_id
        });
    }

    let src = await (await axios.get('https://raw.githubusercontent.com/BochilTeam/database/master/games/asahotak.json')).data;
    let json = src[Math.floor(Math.random() * src.length)];

    let caption = `
${json.soal}

Timeout *${(timeout / 1000).toFixed(0)} detik*
Ketik /ao untuk bantuan
Bonus: ${poin} XP

*Note: Jawab dengan perintah /aoa <jawaban>*
    `.trim();

    let buttons = [
        [{ text: 'Bantuan', callback_data: `ao` }]
    ];

    let msg = await conn.sendMessage(id, caption, {
        reply_to_message_id: m.message_id,
        reply_markup: {
            inline_keyboard: buttons
        }
    });

    asahotak[id] = [
        msg,
        json,
        poin,
        setTimeout(() => {
            if (asahotak[id]) {
                let buttonsTimeout = [
                    [{ text: 'Asah Otak', callback_data: `asahotak` }]
                ];
                conn.sendMessage(id, `Waktu Habis!\nJawabannya adalah: *${json.jawaban}*`, {
                    reply_to_message_id: asahotak[id][0].message_id,
                    reply_markup: {
                        inline_keyboard: buttonsTimeout
                    }
                });
                delete asahotak[id];
            }
        }, timeout)
    ];
};

handler.callback = async ({ conn, callback_query, m, args }) => {
    // Logika callback untuk memulai ulang game
    await conn.answerCallbackQuery(callback_query.id, { text: 'Game dimulai ulang!' });
    await handler({ conn, m, usedPrefix: '/' }); // Memanggil ulang handler utama
};

export default handler;

handler.help = ['asahotak'];
handler.tags = ['game'];
handler.command = ["asahotak"];