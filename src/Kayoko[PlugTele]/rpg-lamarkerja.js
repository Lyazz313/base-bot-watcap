import fs from 'fs/promises';
import path from 'path';

// --- Pastikan baris ini ada di awal file Anda ---
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const COOLDOWN_PERIOD = 3 * 24 * 60 * 60 * 1000; // 3 hari

const jobRequirements = {
    'gojek': { min: 10 }, 'kurir': { min: 10 }, 'sopir': { min: 10 },
    'karyawan indomaret': { min: 20 }, 'kantoran': { min: 30 }, 'dokter': { min: 50 },
    'frontend developer': { min: 40 }, 'web developer': { min: 40 },
    'backend developer': { min: 40 }, 'fullstack developer': { min: 50 },
    'game developer': { min: 40 }, 'pemain sepak bola': { min: 30 },
    'trader': { min: 40 }, 'hunter': { min: 20 }, 'polisi': { min: 30 }
};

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

function capitalizeFirstLetter(str) {
    let words = str.split(" ");
    for (let i = 0; i < words.length; i++) {
        words[i] = words[i].charAt(0).toUpperCase() + words[i].slice(1).toLowerCase();
    }
    return words.join(" ");
}

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    let hours = Math.floor((duration / (1000 * 60 * 60)) % 24);
    let days = Math.floor(duration / (1000 * 60 * 60 * 24));
    
    let parts = [];
    if (days > 0) parts.push(`${days} hari`);
    if (hours > 0) parts.push(`${hours} jam`);
    if (minutes > 0) parts.push(`${minutes} menit`);
    if (seconds > 0) parts.push(`${seconds} detik`);
    
    return parts.join(', ');
}

const handler = async ({ conn, m, args, command }) => {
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
        
        if (typeof user.level === 'undefined') user.level = 0;
        if (typeof user.lastjobchange === 'undefined') user.lastjobchange = 0;
        if (typeof user.job === 'undefined') user.job = 'Pengangguran';
        
        await saveDatabase(db);
        
        const now = new Date().getTime();
        const lastJobChangeTime = user.lastjobchange || 0;
        
        const job = (args[0] || '').toLowerCase();

        if (!job || !Object.keys(jobRequirements).includes(job)) {
            let kerjaan = `乂 *L I S T - J O B*\n\n` +
                          Object.keys(jobRequirements).map(j => `• ${capitalizeFirstLetter(j)}`).join('\n') +
                          `\n\n_Example_: */${command} gojek*`;
            return conn.sendMessage(m.chat.id, kerjaan, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (now - lastJobChangeTime < COOLDOWN_PERIOD) {
            const timeLeft = COOLDOWN_PERIOD - (now - lastJobChangeTime);
            const timers = msToTime(timeLeft);
            return conn.sendMessage(m.chat.id, `Anda telah mengganti pekerjaan baru-baru ini. Silakan tunggu *${timers}* lagi sebelum mengganti pekerjaan lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        let kapital = capitalizeFirstLetter(job);
        let jobLevelRange = jobRequirements[job];

        if (user.level < jobLevelRange.min) {
            return conn.sendMessage(m.chat.id, `Maaf, level Anda tidak mencukupi untuk menjadi ${kapital}. Level yang dibutuhkan minimal adalah *${jobLevelRange.min}*. Level Anda saat ini adalah *${user.level}*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        user.job = kapital;
        user.lastjobchange = now;
        await saveDatabase(db);

        let finalMessage = `Kamu telah memilih *${kapital}* sebagai pekerjaanmu\n\n` +
                           `🎉 Selamat, lamaran kerja kamu telah diterima oleh pihak perusahaan dan sekarang kamu dapat memulai untuk bekerja hari ini.\n\n` +
                           `⤷ Ketik */job* untuk melihat detail pekerjaan.`;

        conn.sendMessage(m.chat.id, finalMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in lamarkerja plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['lamarkerja'];
handler.tags = ['life'];
handler.command = ['lamarkerja'];
handler.rpg = true;

export default handler;