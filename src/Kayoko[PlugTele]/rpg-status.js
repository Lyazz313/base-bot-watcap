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

let handler = async ({ conn, m, text }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        let targetId = userId;
        if (m.reply_to_message && m.reply_to_message.from) {
            targetId = m.reply_to_message.from.id.toString();
        }

        if (!db[targetId] || !db[targetId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Pengguna belum terdaftar di sistem RPG.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[targetId];
        
        const initialProps = {
            money: 0, limit: 10, exp: 0, balance: 0, level: 1, role: 'Newbie', title2: 'Noob', health: 100, stamina: 100
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        let title2 = user.title2 || 'Noob';
        
        let status = `
\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r\r乂 *S T A T U S* 乂\n
∘  👑 *User*:  ${user.registered ? user.name : 'Pengguna'}
∘  💰 *Money*: ${user.money.toLocaleString('id-ID')}
∘  🔖 *Limit*: ${user.limit.toLocaleString('id-ID')}
∘  🧪 *Exp*: ${user.exp.toLocaleString('id-ID')}
∘  🪙 *Balance*: ${user.balance.toLocaleString('id-ID')}
∘  📊 *Level*:  ${user.level}
∘  🎗️ *Role*: ${user.role}
∘  🏷️ *Title*: ${title2}
∘  ❤️ *Darah*: ${user.health}/500
∘  💧 *Stamina*: ${user.stamina}/100`;

        conn.sendMessage(m.chat.id, status, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in status plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['status', 'stats'];
handler.tags = ['rpg'];
handler.command = ['status', 'stats'];
handler.rpg = true;

export default handler;