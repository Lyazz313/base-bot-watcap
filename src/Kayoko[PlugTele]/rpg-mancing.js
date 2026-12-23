import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 3600000; // 1 jam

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
    let h = Math.floor(ms / 3600000);
    let m = Math.floor((ms % 3600000) / 60000);
    let s = Math.floor((ms % 60000) / 1000);
    return `${h} jam ${m} menit ${s} detik`;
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
        
        const initialProps = {
            pancingan: 0, pancingandurability: 0, umpan: 0, lastfishing: 0,
            kepiting: 0, lobster: 0, udang: 0, cumi: 0, gurita: 0, buntal: 0, lele: 0,
            dory: 0, orca: 0, lumba: 0, paus: 0, hiu: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });
        await saveDatabase(db);
        
        if (user.pancingan < 1) return conn.sendMessage(m.chat.id, 'Kamu Harus Mempunyai Fishingrod 🎣 Terlebih Dahulu Jika Ingin Memancing', { reply_to_message_id: m.message_id });
        if (user.pancingandurability < 50) return conn.sendMessage(m.chat.id, 'Pancinganmu Hampir Hancur, Anda Harus Memperbaikinya Terlebih Dahulu Dengan Cara */repair*', { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
        if (user.umpan < 250) return conn.sendMessage(m.chat.id, 'Kamu Membutuhkan Umpan Sebanyak 250 🪱 Untuk Memancing!', { reply_to_message_id: m.message_id });

        const now = new Date().getTime();
        const remainingTime = cooldownMs - (now - user.lastfishing);

        if (remainingTime > 0) {
            const timers = clockString(remainingTime);
            return conn.sendMessage(m.chat.id, `Mohon Tunggu Selama ${timers} Sebelum Memancing Kembali`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        user.lastfishing = now;
        
        let ikan1 = Math.floor(Math.random() * 501);
        let ikan2 = Math.floor(Math.random() * 501);
        let ikan3 = Math.floor(Math.random() * 501);
        let ikan4 = Math.floor(Math.random() * 501);
        let ikan5 = Math.floor(Math.random() * 501);
        let ikan6 = Math.floor(Math.random() * 501);
        let ikan7 = Math.floor(Math.random() * 501);
        let ikan8 = Math.floor(Math.random() * 501);
        let ikan9 = Math.floor(Math.random() * 501);
        let ikan10 = Math.floor(Math.random() * 501);
        let ikan11 = Math.floor(Math.random() * 501);
        let ikan12 = Math.floor(Math.random() * 501);

        let umpans = Math.floor(Math.random() * 11);
        let pancingandurabilitys = Math.floor(Math.random() * 11);
        
        user.kepiting += ikan1;
        user.lobster += ikan2;
        user.udang += ikan3;
        user.cumi += ikan4;
        user.gurita += ikan5;
        user.buntal += ikan6;
        user.dory += ikan7;
        user.orca += ikan8;
        user.lumba += ikan9;
        user.paus += ikan10;
        user.hiu += ikan11;
        user.lele += ikan12;

        user.pancingandurability -= pancingandurabilitys;
        user.umpan -= umpans;
        if (user.umpan < 0) user.umpan = 0;
        if (user.pancingandurability < 0) user.pancingandurability = 0;

        await saveDatabase(db);
        
        let hsl = `*🎣 Hasil tangkapan Mu*
${ikan1 > 0 ? `🦀 Kepiting: ${ikan1}` : ''}
${ikan2 > 0 ? `🦞 Lobster: ${ikan2}` : ''}
${ikan3 > 0 ? `🦐 Udang: ${ikan3}` : ''}
${ikan4 > 0 ? `🦑 Cumi: ${ikan4}` : ''}
${ikan5 > 0 ? `🐙 Gurita: ${ikan5}` : ''}
${ikan6 > 0 ? `🐡 Buntal: ${ikan6}` : ''}
${ikan7 > 0 ? `🐠 Dory: ${ikan7}` : ''}
${ikan8 > 0 ? `🐳 Orca: ${ikan8}` : ''}
${ikan9 > 0 ? `🐬 Lumba: ${ikan9}` : ''}
${ikan10 > 0 ? `🐋 Paus: ${ikan10}` : ''}
${ikan11 > 0 ? `🦈 Hiu: ${ikan11}` : ''}
${ikan12 > 0 ? `🐟 Lele: ${ikan12}` : ''}

Ketik: */kolam* Untuk Melihat Hasilnya
Kerusakan Pancingan: -${pancingandurabilitys}
Umpan Terpakai: -${umpans}
`.trim();
        
        conn.sendMessage(m.chat.id, `Kamu Sedang Memancing...\nTunggu 1 Menit Karena Kamu Lagi Nunggu Ikan`, { reply_to_message_id: m.message_id });
        setTimeout(() => conn.sendMessage(m.chat.id, hsl, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }), 5000);

    } catch (e) {
        console.error("Error in mancing plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['mancing'];
handler.tags = ['rpg'];
handler.command = ['mancing', 'fishing', 'memancing'];
handler.rpg = true;

export default handler;