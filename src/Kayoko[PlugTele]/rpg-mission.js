import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database dan misi
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const MISI_PATH = path.join(process.cwd(), 'lib', 'misi.json');

const cooldownMs = 15 * 60 * 1000; // 15 menit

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

function clockString(ms) {
    let d = Math.floor(ms / 86400000);
    let h = Math.floor(ms / 3600000) % 24;
    let m = Math.floor(ms / 60000) % 60;
    let s = Math.floor(ms / 1000) % 60;
    let parts = [];
    if (d > 0) parts.push(`${d} Hari`);
    if (h > 0) parts.push(`${h} Jam`);
    if (m > 0) parts.push(`${m} Menit`);
    if (s > 0) parts.push(`${s} Detik`);
    return parts.join(' ');
}

let handler = async ({ conn, m, usedPrefix, command }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();
        const misi = JSON.parse(await fs.readFile(MISI_PATH, 'utf-8'));

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let user = db[userId];
        if (typeof user.lastmission !== 'number') user.lastmission = 0;
        if (typeof user.stamina !== 'number') user.stamina = 0;
        if (typeof user.skill !== 'string') user.skill = 'Tidak ada';
        if (typeof user.level !== 'number') user.level = 0;
        
        await saveDatabase(db);
        
        let timeLeft = cooldownMs - (new Date() - user.lastmission);
        if (timeLeft > 0) {
            return conn.sendMessage(m.chat.id, `Kamu Sudah Menjalankan Misi, Tunggu Selama *${clockString(timeLeft)}*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        if (!user.skill) {
            return conn.sendMessage(m.chat.id, "Kamu Belum Mempunyai Skill.", {
                reply_to_message_id: m.message_id
            });
        }

        const mission = misi[Math.floor(Math.random() * misi.length)];
        
        const caption = `*📝 Misi Telah Di Berikan*
📊 *Rank:* ${mission.rank}
✉️ *Misi:* ${mission.misii}
📦 *Reward:*
🧪 Exp: ${mission.exp}
💎 Crystal Mana: ${mission.crystal}
\nKetik *terima* untuk Menerima
Ketik *tolak* untuk Membatalkan
`;

        const buttons = {
            inline_keyboard: [
                [{ text: '✔️ Terima', callback_data: `misi_accept|${mission.rank}|${mission.misii}|${mission.exp}|${mission.crystal}|${mission.staminaCost}|${user.level}|${mission.level}` }],
                [{ text: '❌ Tolak', callback_data: `misi_reject` }]
            ]
        };

        return conn.sendMessage(m.chat.id, caption, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown',
            reply_markup: buttons
        });

    } catch (e) {
        console.error("Error in mission plugin:", e);
        conn.sendMessage(m.chat.id, '❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.', {
            reply_to_message_id: m.message_id
        });
    }
};

handler.callback = async ({ conn, callback_query, m }) => {
    try {
        const data = callback_query.data;
        const fromId = m.from.id.toString();
        const chatId = m.chat.id;
        const messageId = m.message_id;

        const [action, ...args] = data.split('|');
        let user = global.db.data.users[fromId];
        
        if (action === 'misi_reject') {
            await conn.editMessageCaption(chatId, messageId, `Misi dibatalkan.`, {
                reply_markup: { inline_keyboard: [] }
            });
            await conn.answerCallbackQuery(callback_query.id, { text: 'Misi dibatalkan.', show_alert: true });
            return;
        }

        if (action === 'misi_accept') {
            const [rank, misii, exp, crystal, staminaCost, userLevel, requiredLevel] = args;

            if (userLevel < requiredLevel) {
                 await conn.editMessageCaption(chatId, messageId, `❌ Gagal: Level Anda (${userLevel}) tidak mencukupi untuk misi ini. Diperlukan Level ${requiredLevel}.`, {
                    reply_markup: { inline_keyboard: [] }
                });
                return conn.answerCallbackQuery(callback_query.id, { text: 'Level Anda tidak mencukupi.', show_alert: true });
            }
            
            if (user.stamina < staminaCost) {
                 await conn.editMessageCaption(chatId, messageId, `❌ Gagal: Stamina Anda (${user.stamina}) tidak mencukupi. Diperlukan ${staminaCost} stamina.`, {
                    reply_markup: { inline_keyboard: [] }
                });
                return conn.answerCallbackQuery(callback_query.id, { text: 'Stamina tidak mencukupi.', show_alert: true });
            }

            let randomAku = Math.floor(Math.random() * 101);
            let randomKamu = Math.floor(Math.random() * 81);
            
            let resultMessage;
            if (randomAku > randomKamu) {
                user.exp += parseInt(exp);
                user.crystal += parseInt(crystal);
                user.lastmission = new Date().getTime();
                user.stamina -= staminaCost;
                
                resultMessage = `🎉 Misi Berhasil! 🎉
Kamu berhasil menyelesaikan misi *${misii}* dengan rank ${rank}.
\n📦 *Reward:*
🧪 Exp: +${exp}
💎 Crystal Mana: +${crystal}
`;
            } else {
                user.lastmission = new Date().getTime();
                user.stamina -= staminaCost;
                
                let aud = ["Mana Habis", "Stamina Habis", "Diserang Monster", "Dibokong Monster"];
                let aui = aud[Math.floor(Math.random() * aud.length)];
                
                resultMessage = `❌ Misi Gagal! ❌
Gagal Menyelesaikan Misi *${misii}* Dikarenakan *${aui}*.
Stamina Anda berkurang *${staminaCost}*.`;
            }
            
            await saveDatabase(global.db.data.users);
            
            await conn.editMessageCaption(chatId, messageId, resultMessage, {
                reply_markup: { inline_keyboard: [] }
            });

            await conn.answerCallbackQuery(callback_query.id, { text: 'Misi telah diproses.', show_alert: false });
        }

    } catch (e) {
        console.error("Error in mission callback:", e);
        conn.answerCallbackQuery(callback_query.id, { text: '❌ Error saat memproses tombol.', show_alert: true });
    }
};

handler.help = ['mission'];
handler.tags = ['rpg'];
handler.command = ['misi', 'mission'];
handler.rpg = true;

export default handler;