import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 5 * 60 * 1000; // 5 menit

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

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

let handler = async ({ conn, m }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, { text: `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.` }, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        const now = new Date().getTime();

        if (typeof user.lastMineDiamond === 'undefined') user.lastMineDiamond = 0;
        if (typeof user.diamond === 'undefined') user.diamond = 0;
        await saveDatabase(db);
        
        const lastMine = user.lastMineDiamond || 0;
        if (now - lastMine < cooldownMs) {
            const remainingTime = cooldownMs - (now - lastMine);
            const remainingMinutes = Math.ceil(remainingTime / 60000);
            return conn.sendMessage(m.chat.id, { text: `⏳ Kamu sudah menambang diamond.\nTunggu *${remainingMinutes} menit* lagi.` }, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const animationMessages = [
            '🪨 Menggali tanah...',
            '⛏️ Mencari diamond...',
            '💥 Memecahkan batu...',
            '✨ Menemukan kilauan diamond...',
            '🔑 Mengumpulkan hasil tambang...'
        ];
        
        const initialMessage = await conn.sendMessage(m.chat.id, { text: animationMessages[0] });

        for (let i = 1; i < animationMessages.length; i++) {
            await delay(1000 + Math.floor(Math.random() * 500));
            await conn.editMessageText(animationMessages[i], {
                chat_id: m.chat.id,
                message_id: initialMessage.message_id
            });
        }
        
        let diamond = Math.floor(Math.random() * 5) + 1;
        user.diamond += diamond;
        user.lastMineDiamond = now;
        await saveDatabase(db);
        
        const finalMessage = `🎉 *Kamu mendapatkan ${diamond} diamond!*`;
        await conn.editMessageText(finalMessage, {
            chat_id: m.chat.id,
            message_id: initialMessage.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in tambangdiamond plugin:", e);
        conn.sendMessage(m.chat.id, { text: `❌ Terjadi kesalahan saat memproses perintah: ${e.message}` }, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['tambangdiamond'];
handler.tags = ['rpg'];
handler.command = ['tambangdiamond'];
handler.rpg = true;

export default handler;