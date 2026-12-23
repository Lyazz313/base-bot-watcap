import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Fungsi untuk memuat database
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

// Fungsi untuk menyimpan database
async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

const handler = async ({ conn, m, args, text, usedPrefix }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let challengedId;
        if (m.reply_to_message && m.reply_to_message.from) {
            challengedId = m.reply_to_message.from.id.toString();
        } else {
            return conn.sendMessage(m.chat.id, `⚠️ Balas pesan pengguna yang ingin kamu ajak balapan.`, {
                reply_to_message_id: m.message_id
            });
        }

        if (userId === challengedId) {
            return conn.sendMessage(m.chat.id, `❌ Kamu tidak bisa menantang diri sendiri!`, {
                reply_to_message_id: m.message_id
            });
        }

        if (!db[challengedId] || !db[challengedId].registered) {
            const challengedName = db[challengedId]?.name || `pengguna ini`;
            return conn.sendMessage(m.chat.id, `❌ Pengguna ${challengedName} belum terdaftar di sistem RPG.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const challenger = db[userId];
        const challenged = db[challengedId];

        const challengerName = challenger.name || `@${userId.split('@')[0]}`;
        const challengedName = challenged.name || `@${challengedId.split('@')[0]}`;

        await conn.sendMessage(m.chat.id, `🏍️ Balapan antara ${challengerName} dan ${challengedName} dimulai!`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

        // Logika balapan (dari handler.callback sebelumnya)
        const participants = [userId, challengedId];
        const winnerId = participants[Math.floor(Math.random() * participants.length)];
        const winnerName = db[winnerId]?.name || `@${winnerId.split('@')[0]}`;
        
        const prizeTypes = [
            { type: 'money', amount: 293800 },
            { type: 'exp', amount: 5000 },
            { type: 'item', name: 'Aerok' }
        ];
        const prize = prizeTypes[Math.floor(Math.random() * prizeTypes.length)];

        let prizeText = '';
        if (winnerId === userId) {
            if (prize.type === 'money') { challenger.money += prize.amount; prizeText = `Rp ${prize.amount.toLocaleString('id-ID')} money!`; }
            else if (prize.type === 'exp') { challenger.exp += prize.amount; prizeText = `${prize.amount.toLocaleString('id-ID')} exp!`; }
            else { challenger.items = challenger.items || []; challenger.items.push(prize.name); prizeText = `item ${prize.name}!`; }
        } else {
            if (prize.type === 'money') { challenged.money += prize.amount; prizeText = `Rp ${prize.amount.toLocaleString('id-ID')} money!`; }
            else if (prize.type === 'exp') { challenged.exp += prize.amount; prizeText = `${prize.amount.toLocaleString('id-ID')} exp!`; }
            else { challenged.items = challenged.items || []; challenged.items.push(prize.name); prizeText = `item ${prize.name}!`; }
        }
        await saveDatabase(db);
        
        // Mengirim hasil balapan setelah simulasi
        const resultText = `🏍️ *HASIL BALAP MOTOR* 🏍️\n\n`
                         + `🚩 *Pemenang*: ${winnerName} 🏆\n\n`
                         + `🎁 *Hadiah*: ${prizeText}`;

        await conn.sendMessage(m.chat.id, resultText, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in balapmotor plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['balapmotor <tag_lawan>'];
handler.tags = ['rpg'];
handler.command = ['balapmotor'];
handler.rpg = true;

export default handler;