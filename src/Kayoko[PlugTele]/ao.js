import { asahotak } from './game_state.js';

const handler = async ({ conn, m }) => {
    let id = m.chat.id;
    if (!(id in asahotak)) {
        return m.reply("Tidak ada soal yang sedang aktif.");
    }
    
    let json = asahotak[id][1];
    let ans = json.jawaban;
    let clue = ans.replace(/[bcdfghjklmnpqrstvwxyz]/gi, '_');
    
    m.reply('```' + clue + '```');
};

handler.callback = async ({ conn, callback_query, m, args }) => {
    let id = m.chat.id;
    if (!(id in asahotak)) {
        await conn.answerCallbackQuery(callback_query.id, { text: '❌ Tidak ada game yang sedang aktif!', show_alert: true });
        return;
    }
    
    let json = asahotak[id][1];
    let ans = json.jawaban;
    let clue = ans.replace(/[bcdfghjklmnpqrstvwxyz]/gi, '_');
    
    await conn.answerCallbackQuery(callback_query.id);
    await conn.sendMessage(id, '```' + clue + '```', {
        reply_to_message_id: m.message_id
    });
};

export default handler;

handler.command = ["ao"];
handler.help = ["ao"];
handler.tags = ["game"];