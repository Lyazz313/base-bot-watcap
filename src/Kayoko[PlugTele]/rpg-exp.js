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

let handler = async ({ conn, m, args, command }) => {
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
        
        const human = ["strength", "mana", "stamina", "agility", "intelligence"];
        
        // Inisialisasi properti pengguna
        const initialProps = {
            pointxp: 0, strength: 0, mana: 0, stamina: 0, agility: 0, intelligence: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        const hum = (args[0] || '').toLowerCase();
        const amount = parseInt(args[1]);

        if (!hum || isNaN(amount) || amount <= 0) {
            let list = human.map(s => `› ${s.charAt(0).toUpperCase() + s.slice(1)}`).join('\n');
            return conn.sendMessage(m.chat.id, 
                `List Stat:\n${list}\n\n` +
                `Contoh: */${command} strength 1*`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }
        
        if (!human.includes(hum)) {
             let list = human.map(s => `› ${s.charAt(0).toUpperCase() + s.slice(1)}`).join('\n');
             return conn.sendMessage(m.chat.id, 
                `Stat tidak valid. Pilih dari list berikut:\n${list}`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        if (user.pointxp < amount) {
            return conn.sendMessage(m.chat.id, 'Poin Exp Kamu tidak cukup untuk melakukan pertukaran ini.', {
                reply_to_message_id: m.message_id
            });
        }
        
        user[hum] += amount;
        user.pointxp -= amount;
        await saveDatabase(db);

        conn.sendMessage(m.chat.id, 
            `Selamat! Stat *${hum.charAt(0).toUpperCase() + hum.slice(1)}* naik *+${amount}*.\n` +
            `Total point Exp tersisa: *${user.pointxp}*`,
            { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
        );

    } catch (e) {
        console.error("Error in expoint plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['expoint <stat> <jumlah>'];
handler.tags = ['rpg'];
handler.command = ['expoint', 'ex'];
handler.rpg = true;

export default handler;