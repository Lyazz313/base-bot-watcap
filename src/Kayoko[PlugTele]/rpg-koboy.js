import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Cooldown 15 menit
const cooldownMs = 900000;
const maxMoves = 5;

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

function randomReward(max, min) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatRupiah(number) {
    const formatter = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    });
    return formatter.format(number);
}

function getGameStateMessage(playerPosition, criminalPosition, moveCount) {
    return `🤠 Koboy Mengejar Penjahat 🥷

Gerakan Tersisa: *${maxMoves - moveCount}*

Wilayah saya:
${"・".repeat(playerPosition)}🤠${"・".repeat(5 - playerPosition)}
Wilayah penjahat:
${"・".repeat(criminalPosition)}🥷${"・".repeat(5 - criminalPosition)}
Pilih tombol untuk bergerak.`;
}

// Handler untuk perintah utama /koboy
let handler = async ({ conn, m }) => {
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
        if (typeof user.lastkoboy === 'undefined') user.lastkoboy = 0;
        await saveDatabase(db);
        
        const currentTime = Date.now();
        if (currentTime < user.lastkoboy + cooldownMs) {
            const remainingTime = (user.lastkoboy + cooldownMs - currentTime) / 1000;
            return conn.sendMessage(m.chat.id, `Maaf, Anda harus menunggu *${remainingTime.toFixed(0)} detik* sebelum dapat memulai permainan lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let playerPosition, criminalPosition;
        do {
            playerPosition = Math.floor(Math.random() * 6);
            criminalPosition = Math.floor(Math.random() * 6);
        } while (playerPosition === criminalPosition);

        const initialGameState = getGameStateMessage(playerPosition, criminalPosition, 0);
        const buttons = {
            inline_keyboard: [
                [{ text: '◀️ Kiri', callback_data: `koboy_move|${playerPosition}|${criminalPosition}|0|kiri|${userId}` }],
                [{ text: '▶️ Kanan', callback_data: `koboy_move|${playerPosition}|${criminalPosition}|0|kanan|${userId}` }]
            ]
        };

        return conn.sendMessage(m.chat.id, initialGameState, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown',
            reply_markup: buttons
        });

    } catch (e) {
        console.error("Error in koboy plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

// Handler untuk callback tombol
handler.callback = async ({ conn, callback_query, m }) => {
    const fromId = m.from.id.toString();
    const messageId = m.message_id;
    const chatId = m.chat.id;

    const [action, pPosStr, cPosStr, movesStr, moveDirection, senderId] = callback_query.data.split('|');

    if (fromId !== senderId) {
        return conn.answerCallbackQuery(callback_query.id, { text: 'Ini bukan giliranmu!', show_alert: true });
    }

    let playerPosition = parseInt(pPosStr);
    const criminalPosition = parseInt(cPosStr);
    let moveCount = parseInt(movesStr);
    
    if (moveDirection === 'kiri') {
        if (playerPosition > 0) {
            playerPosition--;
        } else {
            return conn.answerCallbackQuery(callback_query.id, { text: 'Kamu sudah di batas kiri!', show_alert: true });
        }
    } else if (moveDirection === 'kanan') {
        if (playerPosition < 5) {
            playerPosition++;
        } else {
            return conn.answerCallbackQuery(callback_query.id, { text: 'Kamu sudah di batas kanan!', show_alert: true });
        }
    } else {
         return conn.answerCallbackQuery(callback_query.id, { text: 'Perintah tidak valid.', show_alert: true });
    }

    moveCount++;
    
    const db = await loadDatabase();
    const user = db[senderId];
    if (typeof user.money === 'undefined') user.money = 0;
    if (typeof user.exp === 'undefined') user.exp = 0;
    
    let resultMessage;
    let buttons = { inline_keyboard: [] };
    
    if (playerPosition === criminalPosition) {
        const earnedMoney = randomReward(1000000, 1);
        const earnedExp = randomReward(10000, 1);
        user.money += earnedMoney;
        user.exp += earnedExp;
        user.lastkoboy = Date.now();
        await saveDatabase(db);
        
        resultMessage = `🎉 Selamat! @${user.name} berhasil mengejar penjahat! 🎉\n\n💰 Mendapatkan uang senilai *${formatRupiah(earnedMoney)}*\n🔼 Dapatkan *${earnedExp}* EXP`;
    } else if (moveCount >= maxMoves) {
        user.lastkoboy = Date.now();
        await saveDatabase(db);
        resultMessage = `😔 Kamu kalah! @${user.name} sudah mencapai batas maksimum gerakan.`;
    } else {
        resultMessage = getGameStateMessage(playerPosition, criminalPosition, moveCount);
        const nextCallbackDataKiri = `koboy_move|${playerPosition}|${criminalPosition}|${moveCount}|kiri|${senderId}`;
        const nextCallbackDataKanan = `koboy_move|${playerPosition}|${criminalPosition}|${moveCount}|kanan|${senderId}`;
        buttons = {
            inline_keyboard: [
                [{ text: '◀️ Kiri', callback_data: nextCallbackDataKiri }],
                [{ text: '▶️ Kanan', callback_data: nextCallbackDataKanan }]
            ]
        };
    }
    
    // Perbaikan: Ganti editMessageCaption dengan editMessageText
    await conn.editMessageText(resultMessage, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: 'Markdown',
        reply_markup: buttons
    });

    await conn.answerCallbackQuery(callback_query.id, { text: 'Gerakanmu telah diproses!', show_alert: false });
};


handler.help = ['koboy'];
handler.tags = ['rpg'];
handler.command = ['koboy'];
handler.rpg = true;

export default handler;