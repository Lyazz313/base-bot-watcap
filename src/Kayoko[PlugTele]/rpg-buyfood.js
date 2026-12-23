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

// Daftar makanan yang tersinkron
const foodItems = {
    nasi: { emoji: '🍚', harga: 100, hp: 10, stamina: 5 },
    roti: { emoji: '🍞', harga: 200, hp: 20, stamina: 8 },
    mie: { emoji: '🍜', harga: 300, hp: 30, stamina: 10 },
    sate: { emoji: '🍢', harga: 500, hp: 50, stamina: 15 },
    burger: { emoji: '🍔', harga: 600, hp: 55, stamina: 20 },
    pizza: { emoji: '🍕', harga: 700, hp: 60, stamina: 25 },
    rendang: { emoji: '🥘', harga: 1000, hp: 100, stamina: 30 },
    steak: { emoji: '🥩', harga: 1500, hp: 120, stamina: 35 },
    ayamgoreng: { emoji: '🍗', harga: 800, hp: 80, stamina: 10 },
    bakso: { emoji: '🍲', harga: 450, hp: 40, stamina: 12 },
    soto: { emoji: '🥣', harga: 550, hp: 50, stamina: 14 },
    ramen: { emoji: '🍜', harga: 650, hp: 65, stamina: 18 },
    kebab: { emoji: '🥙', harga: 750, hp: 70, stamina: 22 },
    kentang: { emoji: '🍟', harga: 250, hp: 20, stamina: 6 },
    eskrim: { emoji: '🍦', harga: 300, hp: 25, stamina: 5 },
    lelebakar: { emoji: '🐟', harga: 900, hp: 90, stamina: 12 },
    ayambakar: { emoji: '🍖', harga: 1200, hp: 100, stamina: 10 },
    ikanbakar: { emoji: '🍖', harga: 1000, hp: 95, stamina: 10 },
    nilabakar: { emoji: '🍖', harga: 1100, hp: 98, stamina: 11 },
    bawalbakar: { emoji: '🍖', harga: 1150, hp: 105, stamina: 13 },
    udangbakar: { emoji: '🍖', harga: 1300, hp: 110, stamina: 14 },
    pausbakar: { emoji: '🍖', harga: 2000, hp: 150, stamina: 20 },
    kepitingbakar: { emoji: '🍖', harga: 1600, hp: 130, stamina: 16 },
    babipanggang: { emoji: '🥠', harga: 1700, hp: 135, stamina: 17 },
    gulaiayam: { emoji: '🍲', harga: 1200, hp: 110, stamina: 12 },
    oporayam: { emoji: '🍜', harga: 1100, hp: 105, stamina: 11 },
    vodka: { emoji: '🍷', harga: 3000, hp: 0, stamina: 0 },
    bandage: { emoji: '💉', harga: 2500, hp: 50, stamina: 0 },
    ganja: { emoji: '☘️', harga: 5000, hp: 0, stamina: 0 },
    soda: { emoji: '🍺', harga: 700, hp: 10, stamina: 2 },
};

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
        if (typeof user.money === 'undefined') user.money = 0;
        if (typeof user.health === 'undefined') user.health = 100;
        await saveDatabase(db);

        const [namaInput, jumlahStr] = args;
        const nama = (namaInput || '').toLowerCase();
        const jumlah = parseInt(jumlahStr) || 1;

        if (!nama) {
            let menu = '*🍱 MENU MAKANAN & OBAT RPG:*\n\n' +
                Object.entries(foodItems)
                    .map(([item, data]) => `🍽 *${item.charAt(0).toUpperCase() + item.slice(1)}* - Rp${data.harga.toLocaleString('id-ID')} [+${data.hp} HP]`)
                    .join('\n') +
                `\n\nGunakan perintah: */buyfood <nama_makanan> <jumlah>*\nContoh: */buyfood nasi 2*`;
            
            return conn.sendMessage(m.chat.id, menu, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const item = foodItems[nama];
        if (!item) {
            return conn.sendMessage(m.chat.id,
                `⚠️ Item *${namaInput}* tidak tersedia!\n` +
                `Ketik */buyfood* untuk melihat daftar item.`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }
        
        const totalHarga = item.harga * jumlah;
        const totalHP = item.hp * jumlah;

        if (user.money < totalHarga) {
            return conn.sendMessage(m.chat.id,
                `💸 Uang kamu tidak cukup untuk membeli *${nama}* sebanyak ${jumlah} unit.\n` +
                `Harga: Rp${totalHarga.toLocaleString('id-ID')}\nSaldo: Rp${user.money.toLocaleString('id-ID')}`,
                { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
            );
        }

        user.money -= totalHarga;
        user[nama] = (user[nama] || 0) + jumlah; // Menambahkan item ke inventori
        user.health = Math.min((user.health || 100) + totalHP, 100);

        await saveDatabase(db);
        
        return conn.sendMessage(m.chat.id,
            `✅ Kamu membeli *${nama.charAt(0).toUpperCase() + nama.slice(1)}* sebanyak ${jumlah} unit seharga Rp${totalHarga.toLocaleString('id-ID')}.\n` +
            `❤️ HP bertambah +${totalHP}\n` +
            `📦 HP sekarang: *${user.health}*\n` +
            `💰 Uang tersisa: *Rp${user.money.toLocaleString('id-ID')}*`,
            { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
        );

    } catch (e) {
        console.error("Error in buyfood plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat membeli makanan: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['buyfood [nama] [jumlah]'];
handler.tags = ['rpg'];
handler.command = ['buyfood'];
handler.rpg = true;

export default handler;