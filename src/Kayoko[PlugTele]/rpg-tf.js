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

const handler = async ({ conn, m, args, usedPrefix, command }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();
        
        const items = {
            'money': 'Money', 'tabungan': 'Tabungan', 'limit': 'Limit', 'potion': 'Potion', 'trash': 'Trash',
            'diamond': 'Diamond', 'common': 'Common Crate', 'uncommon': 'Uncommon Crate', 'mythic': 'Mythic Crate',
            'legendary': 'Legendary Crate', 'string': 'String', 'wood': 'Wood', 'rock': 'Rock', 'iron': 'Iron'
        };
        
        let type = (args[0] || '').toLowerCase();
        let count = args[1] && args[1].length > 0 ? Math.min(99999999999999999999999, Math.max(parseInt(args[1]), 1)) : 1;
        
        let targetId;
        if (m.reply_to_message && m.reply_to_message.from) {
            targetId = m.reply_to_message.from.id.toString();
        } else if (args[2]) {
            targetId = args[2].replace(/[^0-9]/g, '');
        } else if (m.mentionedJid && m.mentionedJid.length > 0) {
            targetId = m.mentionedJid[0].toString();
        }

        if (!targetId || !db[targetId] || !db[targetId].registered) {
            const targetName = db[targetId]?.name || 'Pengguna';
            return conn.sendMessage(m.chat.id, `❗ *Pengguna tidak valid atau tidak terdaftar dalam database bot.* Pastikan Anda men-tag, membalas pesan, atau memasukkan ID pengguna yang benar.`, {
                reply_to_message_id: m.message_id
            });
        }
        
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let sender = db[userId];
        let target = db[targetId];

        if (userId === targetId) {
            return conn.sendMessage(m.chat.id, `🚫 *Anda tidak bisa mentransfer ke diri sendiri!*`, {
                reply_to_message_id: m.message_id
            });
        }
        
        // Inisialisasi properti untuk pengirim dan penerima
        const initialProps = {
            money: 0, tabungan: 0, limit: 0, potion: 0, trash: 0,
            diamond: 0, common: 0, uncommon: 0, mythic: 0, legendary: 0,
            string: 0, wood: 0, rock: 0, iron: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof sender[prop] === 'undefined') sender[prop] = initialProps[prop];
            if (typeof target[prop] === 'undefined') target[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        if (!Object.keys(items).includes(type)) {
            let itemlist = Object.values(items).map(i => `• ${i}`).join('\n');
            return conn.sendMessage(m.chat.id, `*Format Salah!*
Contoh: */transfer money 100 @tag*
    
*Daftar yang bisa ditransfer:*
${itemlist}`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
        }

        if (sender[type] < count) {
            return conn.sendMessage(m.chat.id, `❌ *${items[type]}* kamu tidak mencukupi untuk mentransfer *${count} ${items[type]}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        sender[type] -= count;
        target[type] += count;
        await saveDatabase(db);

        conn.sendMessage(m.chat.id, `✅ Berhasil mentransfer *${count} ${items[type]}* ke @${targetId.split('@')[0]}`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    
    } catch (e) {
        console.error("Error in transfer plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
}

handler.help = ['transfer <item> <jumlah> <tag/id>'];
handler.tags = ['rpg'];
handler.command = ['transfer', 'tf'];
handler.rpg = true;

export default handler;