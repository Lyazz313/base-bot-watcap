import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldownMs = 300000; // 5 menit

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
    let m = Math.floor(ms / 60000);
    let s = Math.floor((ms % 60000) / 1000);
    let parts = [];
    if (m > 0) parts.push(`${m} menit`);
    if (s > 0) parts.push(`${s} detik`);
    return parts.join(' ');
}

let pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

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
        
        if (typeof user.lastkerja === 'undefined') user.lastkerja = 0;
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.exp === 'undefined') user.exp = 0;
        
        const type = (args[0] || '').toLowerCase();
        const now = new Date().getTime();
        
        const jobs = {
            dokter: { emoji: '⚕️', names: ['Dokter Praktek Pribadi', 'Dokter Umum', 'Dokter Gigi', 'Dokter Spesialis'], actions: ['Menyembuhkan', 'Mendiagnosis', 'Menangani', 'Membantu'] },
            kuli: { emoji: '👷‍♂️', names: ['Tukang Bangunan', 'Tukang Las', 'Tukang Kebun', 'Tukang Cat'], actions: ['Membangun', 'Memperbaiki', 'Merawat', 'Melukis'] },
            montir: { emoji: '🔧', names: ['Montir Motor', 'Montir Mobil', 'Montir Sepeda', 'Montir Listrik'], actions: ['Memperbaiki', 'Mengganti', 'Mengoprek', 'Mengatasi'] },
            ojek: { emoji: '🛵', names: ['Ojek Online', 'Ojek Pangkalan', 'Ojek Langganan', 'Ojek Part Time'], actions: ['Mengantar', 'Membawa', 'Menjemput', 'Mengirim'] },
            pedagang: { emoji: '🛒', names: ['Pedagang Pasar', 'Pedagang Kaki Lima', 'Pedagang Keliling', 'Pedagang Online'], actions: ['Menjual', 'Melayani', 'Memasarkan', 'Membeli'] },
            petani: { emoji: '🌾', names: ['Petani Padi', 'Petani Sayur', 'Petani Buah', 'Petani Ternak'], actions: ['Menanam', 'Merawat', 'Memanen', 'Membajak'] },
            penulis: { emoji: '✍️', names: ['Penulis Buku', 'Penulis Artikel', 'Penulis Konten', 'Penulis Skripsi'], actions: ['Menulis', 'Mengedit', 'Menerjemahkan', 'Mencari Ide'] },
            guru: { emoji: '👩‍🏫', names: ['Guru SD', 'Guru SMP', 'Guru SMA', 'Dosen'], actions: ['Mengajar', 'Memberikan Tugas', 'Mengoreksi', 'Membimbing'] },
            desainer: { emoji: '🎨', names: ['Desainer Grafis', 'Desainer Mode', 'Desainer Interior', 'Desainer Produk'], actions: ['Mendesain', 'Mengedit', 'Membuat Konsep', 'Melakukan Riset'] },
            programmer: { emoji: '💻', names: ['Frontend Developer', 'Backend Developer', 'Full-stack Developer', 'Game Developer'], actions: ['Mendesain UI', 'Menulis Kode', 'Mengembangkan Fitur', 'Menguji'] },
            musisi: { emoji: '🎵', names: ['Pemain Gitar', 'Penyanyi', 'Produser Musik', 'Komposer'], actions: ['Membuat Lagu', 'Rekaman', 'Menulis Lirik', 'Belajar Musik Baru'] },
            polisi: { emoji: '👮‍♂️', names: ['Polisi Lalu Lintas', 'Detektif', 'Polisi Patroli', 'Polisi Kriminal'], actions: ['Menangkap', 'Menyelidiki', 'Mengawasi', 'Melindungi'] },
            damkar: { emoji: '🚒', names: ['Pemadam Kebakaran', 'Petugas Rescue', 'Driver Damkar', 'Petugas Hydrant'], actions: ['Memadamkan', 'Menyelamatkan', 'Mengendalikan', 'Mengevakuasi'] },
            nelayan: { emoji: '🐟', names: ['Nelayan Laut', 'Nelayan Sungai', 'Nelayan Danau', 'Nelayan Kolam'], actions: ['Menangkap', 'Memancing', 'Mengumpulkan', 'Menjaring'] },
            penambang: { emoji: '⛏️', names: ['Penambang Emas', 'Penambang Batu Bara', 'Penambang Bijih Besi', 'Penambang Batu'], actions: ['Menggali', 'Menambang', 'Mengangkut', 'Memproses'] },
            sopir: { emoji: '🚗', names: ['Sopir Taksi', 'Sopir Truk', 'Sopir Pribadi', 'Sopir Bus'], actions: ['Mengantar', 'Mengemudi', 'Menjemput', 'Mengirim'] },
            aktorbokep: { emoji: '🎥', names: ['Aktor Bokep', 'Bintang Film Dewasa', 'Pemain Porno', 'Artis XXX'], actions: ['Berakting', 'Syuting', 'Bermain', 'Berperan'] },
            hacker: { emoji: '💻', names: ['Hacker White Hat', 'Hacker Black Hat', 'Hacker Grey Hat', 'Pentester'], actions: ['Meretas', 'Menganalisis', 'Menjebol', 'Melindungi'] },
            tentara: { emoji: '🎖️', names: ['Tentara Infanteri', 'Tentara Kavaleri', 'Tentara Artileri', 'Tentara Penerbangan'], actions: ['Berpatroli', 'Menyerang', 'Melindungi', 'Bertempur'] },
            kameramen: { emoji: '📹', names: ['Kameramen TV', 'Kameramen Film', 'Kameramen Dokumenter', 'Kameramen Perkawinan'], actions: ['Merekam', 'Mengambil Gambar', 'Mengedit Video', 'Mengatur Pencahayaan'] },
            pelayan: { emoji: '🍽️', names: ['Pelayan Restoran', 'Pelayan Cafe', 'Pelayan Bar', 'Pelayan Hotel'], actions: ['Melayani', 'Mengambil Pesanan', 'Membersihkan Meja', 'Menyajikan Makanan'] },
            koki: { emoji: '👨🏻‍🍳', names: ['Koki Sushi', 'Koki Italia', 'Koki Prancis', 'Koki Pastry'], actions: ['Memasak', 'Mempersiapkan Bahan', 'Mengatur Menu', 'Menghias Hidangan'] }
        };
        
        const coinRewards = {
            dokter: { min: 60000, max: 300000 }, kuli: { min: 40000, max: 250000 }, montir: { min: 45000, max: 150000 },
            ojek: { min: 50000, max: 120000 }, pedagang: { min: 55000, max: 110000 }, petani: { min: 48000, max: 960000 },
            penulis: { min: 42000, max: 840000 }, guru: { min: 48000, max: 960000 }, desainer: { min: 50000, max: 1000000 },
            programmer: { min: 55000, max: 1100000 }, musisi: { min: 45000, max: 900000 }, polisi: { min: 50000, max: 1000000 },
            damkar: { min: 50000, max: 1000000 }, nelayan: { min: 45000, max: 900000 }, penambang: { min: 60000, max: 1200000 },
            sopir: { min: 40000, max: 800000 }, aktorbokep: { min: 70000, max: 1400000 }, hacker: { min: 60000, max: 1200000 },
            tentara: { min: 50000, max: 1000000 }, kameramen: { min: 40000, max: 800000 }, pelayan: { min: 35000, max: 700000 },
            koki: { min: 45000, max: 900000 }
        };

        let job = jobs[type];
        if (!job) {
            let jobList = Object.entries(jobs).map(([key, val]) => `${val.emoji} *${key.charAt(0).toUpperCase() + key.slice(1)}*`).join('\n');
            return conn.sendMessage(m.chat.id, `*Pilih salah satu pekerjaan yang tersedia!*\n\n${jobList}\n\n*_Contoh: /kerja ojek_*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
    
        if (now - user.lastkerja < cooldownMs) {
            const timeLeft = cooldownMs - (now - user.lastkerja);
            return conn.sendMessage(m.chat.id, `Kamu sudah bekerja, saatnya istirahat selama *${clockString(timeLeft)}*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const randomName = pickRandom(job.names);
        const randomAction = pickRandom(job.actions);
        const coinReward = Math.floor(Math.random() * (coinRewards[type].max - coinRewards[type].min + 1)) + coinRewards[type].min;
    
        user.money += coinReward;
        user.lastkerja = now;
        await saveDatabase(db);
        
        conn.sendMessage(m.chat.id, `Kamu Baru Selesai ${randomAction} *${job.emoji} ${randomName}*\nDan Mendapatkan Uang Senilai *Rp.${coinReward.toLocaleString('id-ID')}*`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });

    } catch (e) {
        console.error("Error in kerja plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['kerja'];
handler.tags = ['rpg'];
handler.command = ['kerja'];
handler.rpg = true;

export default handler;