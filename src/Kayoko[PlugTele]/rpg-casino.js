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

let fruits = ['🍒', '🍋', '🍉', '🍇', '🍊', '🍓', '🍍'];

const handler = async ({ conn, m, args, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        if (typeof user.money === 'undefined') user.money = 0;
        await saveDatabase(db);
        
        const betAmount = parseInt(args[0]) || 1;

        if (betAmount <= 0 || isNaN(betAmount)) {
            return conn.sendMessage(m.chat.id, `⚠️ Jumlah taruhan harus angka positif.\nContoh: */casino 5000*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (user.money < betAmount) {
            return conn.sendMessage(m.chat.id, `💰 Uang kamu tidak cukup untuk bertaruh *${betAmount.toLocaleString('id-ID')}*!`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let slot1 = fruits[Math.floor(Math.random() * fruits.length)];
        let slot2 = fruits[Math.floor(Math.random() * fruits.length)];
        let slot3 = fruits[Math.floor(Math.random() * fruits.length)];

        let isJackpot = (slot1 === slot2 && slot2 === slot3);
        let winAmount = isJackpot ? betAmount * 5 : 0;
        
        let resultMessage;
        if (isJackpot) {
            user.money += winAmount;
            resultMessage = `🎉 JACKPOT!!! 🎉\nKamu menang *Rp${winAmount.toLocaleString('id-ID')}*!\n\nResult: ${slot1} | ${slot2} | ${slot3}`;
        } else {
            user.money -= betAmount;
            resultMessage = `Kamu kalah *Rp${betAmount.toLocaleString('id-ID')}*.\n\nResult: ${slot1} | ${slot2} | ${slot3}\nCoba lagi lain kali!`;
        }
        
        await saveDatabase(db);
        
        conn.sendMessage(m.chat.id, resultMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in casino plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat bermain casino: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['casino <jumlah_taruhan>'];
handler.tags = ['rpg'];
handler.command = ['casino'];
handler.rpg = true;

export default handler;