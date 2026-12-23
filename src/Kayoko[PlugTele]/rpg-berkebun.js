import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Waktu cooldown dalam milidetik (30 menit)
const cooldownMs = 1800000;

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

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    let hours = Math.floor((duration / (1000 * 60 * 60)) % 24);

    hours = (hours < 10) ? "0" + hours : hours;
    minutes = (minutes < 10) ? "0" + minutes : minutes;
    seconds = (seconds < 10) ? "0" + seconds : seconds;

    return `${hours} jam ${minutes} menit ${seconds} detik`;
}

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
        
        let user = db[userId];
        
        const fruitProps = ['bibitapel', 'bibitanggur', 'bibitmangga', 'bibitpisang', 'bibitjeruk', 'apel', 'anggur', 'mangga', 'pisang', 'jeruk', 'tiketcoin', 'lastberkebon'];
        fruitProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });
        
        const now = new Date().getTime();
        const last = user.lastberkebon || 0;

        if (now - last < cooldownMs) {
            const remainingTime = cooldownMs - (now - last);
            return conn.sendMessage(m.chat.id, `Anda sudah menanam.\nMohon tunggu hasil panenmu.\nTunggu selama *${msToTime(remainingTime)}* lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const requiredSeeds = 500;
        const seedTypes = ['bibitapel', 'bibitanggur', 'bibitmangga', 'bibitpisang', 'bibitjeruk'];
        
        const hasAllSeeds = seedTypes.every(seed => user[seed] >= requiredSeeds);

        if (!hasAllSeeds) {
            let missingSeeds = seedTypes.filter(seed => user[seed] < requiredSeeds);
            let missingSeedsMessage = `*Pastikan kamu memiliki minimal 500 dari semua bibit berikut:*\n`;
            missingSeedsMessage += missingSeeds.map(seed => `- ${seed.replace('bibit', '')} (${user[seed] || 0}/${requiredSeeds})`).join('\n');
            missingSeedsMessage += `\n\nKetik */shop buy <nama_bibit> 500* untuk membeli.`;
            
            return conn.sendMessage(m.chat.id, missingSeedsMessage, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let pisangPoin = Math.floor(Math.random() * 501);
        let anggurPoin = Math.floor(Math.random() * 501);
        let manggaPoin = Math.floor(Math.random() * 501);
        let jerukPoin = Math.floor(Math.random() * 501);
        let apelPoin = Math.floor(Math.random() * 501);
        
        user.pisang += pisangPoin;
        user.anggur += anggurPoin;
        user.mangga += manggaPoin;
        user.jeruk += jerukPoin;
        user.apel += apelPoin;
        user.tiketcoin += 1;

        seedTypes.forEach(seed => {
            user[seed] -= requiredSeeds;
        });

        user.lastberkebon = now;
        await saveDatabase(db);
        
        const userName = m.from.first_name || 'Pengguna';
        let hsl = `Selamat ${userName}, Kamu mendapatkan hasil panen: \n` +
                  `+${pisangPoin} 🍌 Pisang\n` +
                  `+${manggaPoin} 🥭 Mangga\n` +
                  `+${anggurPoin} 🍇 Anggur\n` +
                  `+${jerukPoin} 🍊 Jeruk\n` +
                  `+${apelPoin} 🍎 Apel\n` +
                  `+1 🎫 Tiketcoin`;

        conn.sendMessage(m.chat.id, hsl, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in berkebon plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['berkebon'];
handler.tags = ['rpg'];
handler.command = ['berkebon', 'berkebun'];
handler.group = true;
handler.rpg = true;

export default handler;