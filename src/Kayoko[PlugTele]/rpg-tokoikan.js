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

const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(num);

const fishPrices = {
    buy: {
        paus: 25000, kepiting: 15000, gurita: 30000, cumi: 9000, dory: 50000,
        lumba: 100000, hiu: 80000, udang: 10000, ikan: 2000, orca: 20000,
        lobster: 10000, buntal: 15000
    },
    sell: {
        paus: 10000, kepiting: 8000, gurita: 15000, cumi: 5000, dory: 30000,
        lumba: 100000, hiu: 40000, udang: 8000, ikan: 1000, orca: 15000,
        lobster: 8000, buntal: 7000
    }
};

let handler = async ({ conn, m, command, args }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const user = db[userId];
        const fullText = m.text?.split(' ');
        const jualbeli = (args[0] || '').toLowerCase();
        const _type = (args[1] || '').toLowerCase();
        const count = args[2] && args[2].length > 0 ? Math.min(99999999, Math.max(parseInt(args[2]), 1)) : 1;
        
        // Inisialisasi semua properti ikan
        const fishProps = Object.keys(fishPrices.buy);
        fishProps.forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = 0;
        });
        await saveDatabase(db);
        
        const Schat = `
*「 TOKO IKAN 」*

Penggunaan */tokoikan <Buy|sell> <item> <jumlah>*
Contoh: */tokoikan buy orca 1*

▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Ikan   |  Harga Beli*
🐳 Paus      Rp.${formatNumber(fishPrices.buy.paus)}
🦀 Kepiting  Rp.${formatNumber(fishPrices.buy.kepiting)}
🐋 Orca      Rp.${formatNumber(fishPrices.buy.orca)}
🐟 Ikan      Rp.${formatNumber(fishPrices.buy.ikan)}
🦐 Udang     Rp.${formatNumber(fishPrices.buy.udang)}
🐙 Gurita    Rp.${formatNumber(fishPrices.buy.gurita)}
🦑 Cumi      Rp.${formatNumber(fishPrices.buy.cumi)}
🐠 Dory      Rp.${formatNumber(fishPrices.buy.dory)}
🐬 Lumba²    Rp.${formatNumber(fishPrices.buy.lumba)}
🦞 Lobster   Rp.${formatNumber(fishPrices.buy.lobster)}
🐡 Buntal    Rp.${formatNumber(fishPrices.buy.buntal)}

▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Ikan   |  Harga Jual*
🐳 Paus      Rp.${formatNumber(fishPrices.sell.paus)}
🦀 Kepiting  Rp.${formatNumber(fishPrices.sell.kepiting)}
🐋 Orca      Rp.${formatNumber(fishPrices.sell.orca)}
🐟 Ikan      Rp.${formatNumber(fishPrices.sell.ikan)}
🦐 Udang     Rp.${formatNumber(fishPrices.sell.udang)}
🐙 Gurita    Rp.${formatNumber(fishPrices.sell.gurita)}
🦑 Cumi      Rp.${formatNumber(fishPrices.sell.cumi)}
🐠 Dory      Rp.${formatNumber(fishPrices.sell.dory)}
🐬 Lumba²    Rp.${formatNumber(fishPrices.sell.lumba)}
🦞 Lobster   Rp.${formatNumber(fishPrices.sell.lobster)}
🐡 Buntal    Rp.${formatNumber(fishPrices.sell.buntal)}
`.trim();
        
        if (/fishop|tokoikan/i.test(command)) {
            if (!jualbeli) return conn.sendMessage(m.chat.id, Schat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });

            switch (jualbeli) {
            case 'buy':
                const buyItem = fishPrices.buy[_type];
                if (!buyItem) return conn.sendMessage(m.chat.id, `Item *${_type}* tidak ada di toko.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                const buyPrice = buyItem * count;
                if (user.money >= buyPrice) {
                    user.money -= buyPrice;
                    user[_type] += count;
                    await saveDatabase(db);
                    conn.sendMessage(m.chat.id, `✅ Berhasil membeli ${count} ${_type} dengan harga ${buyPrice.toLocaleString('id-ID')} money.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                } else {
                    conn.sendMessage(m.chat.id, `💸 Uangmu tidak cukup. Butuh ${buyPrice.toLocaleString('id-ID')} money.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                break;

            case 'sell':
                const sellPrice = fishPrices.sell[_type];
                if (!sellPrice) return conn.sendMessage(m.chat.id, `Item *${_type}* tidak bisa dijual.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                if (user[_type] >= count) {
                    user[_type] -= count;
                    user.money += sellPrice * count;
                    await saveDatabase(db);
                    conn.sendMessage(m.chat.id, `✅ Berhasil menjual ${count} ${_type} dan mendapatkan ${((sellPrice * count).toLocaleString('id-ID'))} money.`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                } else {
                    conn.sendMessage(m.chat.id, `❌ Kamu tidak punya cukup ${_type} untuk dijual. Punya: ${user[_type] || 0}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                break;

            default:
                return conn.sendMessage(m.chat.id, Schat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
            }
        }
    } catch (e) {
        console.error("Error in fishop plugin:", e);
        return conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['tokoikan <sell|buy> <args>'];
handler.tags = ['rpg'];
handler.command = ['tokoikan', 'fishop'];
handler.rpg = true;

export default handler;