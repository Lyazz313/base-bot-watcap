import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 30 * 60 * 1000; // 30 menit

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

let handler = async ({ conn, m, usedPrefix }) => {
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
        const now = Date.now();

        if (typeof user.lastMandi === 'undefined') user.lastMandi = 0;
        if (typeof user.kebersihan === 'undefined') user.kebersihan = 50;
        if (typeof user.exp === 'undefined') user.exp = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.inventory === 'undefined') user.inventory = [];
        await saveDatabase(db);
        
        if (now - user.lastMandi < cooldownMs) {
            let sisa = cooldownMs - (now - user.lastMandi);
            let menit = Math.floor(sisa / 60000);
            let detik = Math.floor((sisa % 60000) / 1000);
            return conn.sendMessage(m.chat.id, `🚿 Kamu sudah mandi.\nTunggu *${menit} menit ${detik} detik* lagi untuk mandi lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        user.lastMandi = now;

        let exp = Math.floor(Math.random() * 300) + 500;
        let money = Math.floor(Math.random() * 10000) + 5000;
        user.exp += exp;
        user.money += money;
        user.kebersihan = Math.min((user.kebersihan || 50) + 30, 100);

        let dapatItem = Math.random() < 0.1;
        let itemLangka = 'Sabun Legendaris';
        if (dapatItem) {
            user.inventory.push(itemLangka);
        }

        let ucapan = [
            'Kamu mandi pakai sabun wangi!',
            'Airnya segar banget ya!',
            'Kamu selesai mandi dan merasa segar.',
            'Kamu nyanyi di kamar mandi tadi ya?',
            'Jangan lupa sikat gigi juga!',
            'Seekor kucing nyelonong masuk kamar mandi!',
            'Sabunmu licin banget sampai hampir jatuh!'
        ];
        let randomUcapan = ucapan[Math.floor(Math.random() * ucapan.length)];

        let teks = `🛁 ${randomUcapan}\n\n💰 Uang: *Rp${money.toLocaleString('id-ID')}*\n⭐ EXP: *+${exp}*\n🧼 Kebersihan: *${user.kebersihan}%*`;

        if (dapatItem) teks += `\n🎁 Kamu menemukan item langka: *${itemLangka}*!`;
        
        await saveDatabase(db);
        
        await conn.sendMessage(m.chat.id, teks, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in mandi plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['mandi'];
handler.tags = ['rpg'];
handler.command = ['mandi'];
handler.rpg = true;

export default handler;