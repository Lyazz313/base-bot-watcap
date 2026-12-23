import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 600000; // 10 menit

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

    let parts = [];
    if (minutes > 0) parts.push(`${minutes} menit`);
    if (seconds > 0) parts.push(`${seconds} detik`);

    return parts.join(' ');
}

function getCharacterOptions() {
    return [
        'ubed', 'ujang', 'ares', 'hilmi', 'rama',
        'apuw', 'akmal', 'fauzan', 'akbad', 'all',
        'gusti', 'repan', 'wisnu', 'yoga', 'maman',
        'Gucci', 'Seres cp', 'Adi', 'Risky', 'Bobi', 'helda',
    ];
}

function generateRandomLocation() {
    const locations = ['Taman', 'Pantai', 'Kafe', 'Museum', 'Bioskop', 'Restoran Mewah', 'Pasar Malam', 'Taman Air', 'Pusat Perbelanjaan', 'Tempat Karaoke', 'nightclub', 'oyo'];
    return locations[Math.floor(Math.random() * locations.length)];
}

let handler = async ({ conn, m, args }) => {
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
        if (typeof user.lastdate === 'undefined') user.lastdate = 0;
        
        const currentTime = new Date().getTime();
        const timeDiff = currentTime - user.lastdate;
        const characterOptions = getCharacterOptions();

        // --- Perbaikan di sini: Menggunakan args[0] ---
        if (!args[0]) {
            const characterList = characterOptions.map((char, index) => `${index + 1}. ${char}`).join('\n');
            return conn.sendMessage(m.chat.id, `Silakan pilih karakter dengan format */kencan [nomor karakter]*.\n\n*List Karakter:*\n${characterList}`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        if (timeDiff < cooldownMs) {
            const remainingTime = cooldownMs - timeDiff;
            return conn.sendMessage(m.chat.id, `Anda harus menunggu *${msToTime(remainingTime)}* lagi sebelum berkencan lagi. ⏳`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        // --- Perbaikan di sini: Menggunakan args[0] ---
        const selectedCharacterIndex = parseInt(args[0]) - 1;
        if (isNaN(selectedCharacterIndex) || selectedCharacterIndex < 0 || selectedCharacterIndex >= characterOptions.length) {
            return conn.sendMessage(m.chat.id, 'Pilihan karakter tidak valid. Kencan dibatalkan.', {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const selectedCharacter = characterOptions[selectedCharacterIndex];
        const partnerName = selectedCharacter;
        const dateLocation = generateRandomLocation();
        const dateInfo = `
💑 *Informasi Kencan* 💑
👤 Nama Pasangan: ${partnerName}
📍 Tempat Kencan: ${dateLocation}
        `;

        const ending = "Akhir yang Bahagia";
        const fullMessage = `Anda sedang berkencan dengan ${partnerName}!\n\n${dateInfo}\n\nKencan selesai!\n\n${ending}`;

        user.lastdate = currentTime;
        await saveDatabase(db);
        
        conn.sendMessage(m.chat.id, fullMessage, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in kencan plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['kencan'];
handler.tags = ['rpg'];
handler.command = ['kencan'];
handler.rpg = true;

export default handler;