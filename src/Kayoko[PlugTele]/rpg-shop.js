import fs from 'fs/promises';
import path from 'path';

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

const shopPrices = {
    buy: {
        potion: 45000, tiketcn: 500000, pistol: 1500000, peluru: 29999, diamond: 200000,
        common: 80000, uncommon: 50000, mythic: 200000, legendary: 505000, trash: 120,
        gelas: 150, plastik: 250, wood: 1000, botol: 300, kaleng: 400, kardus: 400,
        pisang: 5500, mangga: 4600, jeruk: 6000, anggur: 5500, apel: 5500, bibitpisang: 550,
        bibitmangga: 550, bibitjeruk: 550, bibitanggur: 550, bibitapel: 550, gardenboxs: 65000,
        berlian: 150000, emerald: 650000, gold: 150000, phonix: 1000000000, griffin: 100000000,
        kyubi: 100000000, naga: 100000000, centaur: 100000000, kuda: 50000000, rubah: 100000000,
        kucing: 5000000, serigala: 50000000, petfood: 25000, healtmonster: 20000, pet: 150000,
        limit: 750000000, aqua: 5000, iron: 20000, string: 50000, umpan: 1500, pancingan: 1000000,
        rock: 500, tiketcoin: 500, koinExpg: 500000, sushi: 12000, pickaxe: 650000,
        eleksirb: 500, coal: 50000, herbs: 17000, fruits: 7500, mushrooms: 12000,
        crystal: 80000, feathers: 10000, aerozine: 100000, shield: 12000000
    },
    sell: {
        potion: 100, diamond: 25000, common: 1000, uncommon: 4500, mythic: 1000,
        legendary: 5000, trash: 5, gelas: 50, plastik: 100, wood: 400, botol: 50,
        kaleng: 100, kardus: 50, pisang: 100, mangga: 150, jeruk: 300, anggur: 150,
        apel: 400, bibitpisang: 50, bibitmangga: 50, bibitjeruk: 50, bibitanggur: 50,
        bibitapel: 50, gardenboxs: 35000, berlian: 10000, emerald: 55000, goldbatang: 10000,
        gold: 15000, phonix: 1000000, griffin: 100000, kyubi: 100000, naga: 100000,
        centaur: 100000, kuda: 100000, rubah: 100000, kucing: 50000, serigala: 500000,
        petfood: 10000, pet: 1000, aqua: 1000, iron: 5000, string: 5000, umpan: 100,
        pancingan: 50000, rock: 100, coal: 20000, herbs: 4500, fruits: 250, mushrooms: 3000,
        crystal: 38000, feathers: 4000, aerozine: 30000
    }
};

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
        
        const user = db[userId];
        const fullText = m.text?.split(' ');
        const command = (fullText?.[0] || '').substring(1).toLowerCase();
        const args = fullText?.slice(1) || [];

        const jualbeli = (args[0] || '').toLowerCase();
        const _type = (args[1] || '').toLowerCase();
        const count = args[2] && args[2].length > 0 ? Math.min(999999999999999, Math.max(parseInt(args[2]), 1)) : 1;

        const armor = user.armor || 0;
        const armorPrice = (armor === 0 ? 20000 : armor === 1 ? 49999 : armor === 2 ? 99999 : armor === 3 ? 149999 : armor === 4 ? 299999 : 0);
        
        const sword = user.sword || 0;
        const swordPrice = (sword === 0 ? 50000 : sword === 1 ? 150000 : sword === 2 ? 300000 : sword === 3 ? 600000 : sword === 4 ? 1200000 : 0);
        
        const katana = user.katana || 0;
        const katanaPrice = (katana === 0 ? 65000 : katana === 1 ? 300000 : katana === 2 ? 650000 : katana === 3 ? 1300000 : katana === 4 ? 2600000 : 0);
        
        const Kchat = `
█▀ █░█ █▀█ █▀█
▄█ █▀█ █▄█ █▀▀

Penggunaan */shop <Buy|sell> <item> <jumlah>*
Contoh: */shop buy potion 1*
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Kebutuhan   |  Harga Beli*
🔖 Limit:     Rp.${formatNumber(shopPrices.buy.limit)}
🎫 TiketM:     Rp.${formatNumber(shopPrices.buy.healtmonster)}
🎟 Kupon:     Rp.${formatNumber(shopPrices.buy.tiketcoin)}
🎟 KoinExpg:     Rp.${formatNumber(shopPrices.buy.koinExpg)}
🎫 Tiketcn:     Rp.${formatNumber(shopPrices.buy.tiketcn)}
⛽ Aerozine:      Rp.${formatNumber(shopPrices.buy.aerozine)}
🛡 Shield:       Rp.${formatNumber(shopPrices.buy.shield)}

*Kebutuhan   |  Harga Jual*
🔖 Limit:     Nggak Dijual
⛽ Aerozine:     Rp.${formatNumber(shopPrices.sell.aerozine)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Bibit Buah   |  Harga Beli*
🌾 BibitPisang:       Rp.${formatNumber(shopPrices.buy.bibitpisang)}
🌾 BibitAnggur:       Rp.${formatNumber(shopPrices.buy.bibitanggur)}
🌾 BibitMangga:       Rp.${formatNumber(shopPrices.buy.bibitmangga)}
🌾 BibitJeruk:       Rp.${formatNumber(shopPrices.buy.bibitjeruk)}
🌾 BibitApel:       Rp.${formatNumber(shopPrices.buy.bibitapel)}
📦 Gardenboxs:     Rp.${formatNumber(shopPrices.buy.gardenboxs)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Barang   |  Harga Beli*
🧪 Potion:       Rp.${formatNumber(shopPrices.buy.potion)}
🌿 Herbal:       Rp.${formatNumber(shopPrices.buy.herbs)}
💎 Diamond:     Rp.${formatNumber(shopPrices.buy.diamond)}
🧊 Kristal:       Rp.${formatNumber(shopPrices.buy.crystal)}
💚 Emerald:     Rp.${formatNumber(shopPrices.buy.emerald)}
📦 Common:     Rp.${formatNumber(shopPrices.buy.common)}
📦 Uncommon:  Rp.${formatNumber(shopPrices.buy.uncommon)}
🎁 Mythic:     Rp.${formatNumber(shopPrices.buy.mythic)}
🎁 Legendary:  Rp.${formatNumber(shopPrices.buy.legendary)}
🗑 Trash:     Rp.${formatNumber(shopPrices.buy.trash)}
🧶 String:       Rp.${formatNumber(shopPrices.buy.string)}
⚙️ Iron:       Rp.${formatNumber(shopPrices.buy.iron)}
🪨 Rock:       Rp.${formatNumber(shopPrices.buy.rock)}
⚫ Coal:       Rp.${formatNumber(shopPrices.buy.coal)}
🪶 Bulu:       Rp.${formatNumber(shopPrices.buy.feathers)}
🍼 Botol:       Rp.${formatNumber(shopPrices.buy.botol)}
🍾 Kaleng:       Rp.${formatNumber(shopPrices.buy.kaleng)}
📦 Kardus:       Rp.${formatNumber(shopPrices.buy.kardus)}
🍶 Gelas:       Rp.${formatNumber(shopPrices.buy.gelas)}
🥡 Plastik:       Rp.${formatNumber(shopPrices.buy.plastik)}
🪵 Wood:       Rp.${formatNumber(shopPrices.buy.wood)}
💍 Berlian:       Rp.${formatNumber(shopPrices.buy.berlian)}
🪙 Gold:       Rp.${formatNumber(shopPrices.buy.gold)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Barang   |  Harga Jual*
🧪 Potion:       Rp.${formatNumber(shopPrices.sell.potion)}
🌿 Herbal:       Rp.${formatNumber(shopPrices.sell.herbs)}
💎 Diamond:     Rp.${formatNumber(shopPrices.sell.diamond)}
🧊 Kristal:       Rp.${formatNumber(shopPrices.sell.crystal)}
💚 Emerald      Rp.${formatNumber(shopPrices.sell.emerald)}
📦 Common:     Rp.${formatNumber(shopPrices.sell.common)}
📦 Uncommon:  Rp.${formatNumber(shopPrices.sell.uncommon)}
🎁 Mythic:     Rp.${formatNumber(shopPrices.sell.mythic)}
🎁 Legendary:  Rp.${formatNumber(shopPrices.sell.legendary)}
🗑 Trash:     Rp.${formatNumber(shopPrices.sell.trash)}
🧶 String:       Rp.${formatNumber(shopPrices.sell.string)}
⚙️ Iron:       Rp.${formatNumber(shopPrices.sell.iron)}
🪨 Rock:       Rp.${formatNumber(shopPrices.sell.rock)}
⚫ Coal:       Rp.${formatNumber(shopPrices.sell.coal)}
🪶 Bulu:       Rp.${formatNumber(shopPrices.sell.feathers)}
🍼 Botol:       Rp.${formatNumber(shopPrices.sell.botol)}
🍾 Kaleng:       Rp.${formatNumber(shopPrices.sell.kaleng)}
📦 Kardus:       Rp.${formatNumber(shopPrices.sell.kardus)}
🍶 Gelas:       Rp.${formatNumber(shopPrices.sell.gelas)}
🥡 Plastik:       Rp.${formatNumber(shopPrices.sell.plastik)}
🪵 Wood:       Rp.${formatNumber(shopPrices.sell.wood)}
💍 Berlian:       Rp.${formatNumber(shopPrices.sell.berlian)}
🪙 Gold:       Rp.${formatNumber(shopPrices.sell.gold)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*List Makanan:*

*Makanan | Harga Beli*
🍌 Pisang:       Rp.${formatNumber(shopPrices.buy.pisang)}
🍇 Anggur:       Rp.${formatNumber(shopPrices.buy.anggur)}
🥭 Mangga:       Rp.${formatNumber(shopPrices.buy.mangga)}
🍊 Jeruk:       Rp.${formatNumber(shopPrices.buy.jeruk)}
🍎 Apel:       Rp.${formatNumber(shopPrices.buy.apel)}
🍣 Sushi:       Rp.${formatNumber(shopPrices.buy.sushi)}
🍯 Madu:        Rp.${formatNumber(shopPrices.buy.fruits)}
🍄 Jamur:       Rp.${formatNumber(shopPrices.buy.mushrooms)}
🦴 Petfood:       Rp.${formatNumber(shopPrices.buy.petfood)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Makanan | Harga Jual*
🍌 Pisang:       Rp.${formatNumber(shopPrices.sell.pisang)}
🍇 Anggur:       Rp.${formatNumber(shopPrices.sell.anggur)}
🥭 Mangga:       Rp.${formatNumber(shopPrices.sell.mangga)}
🍊 Jeruk:       Rp.${formatNumber(shopPrices.sell.jeruk)}
🍎 Apel:       Rp.${formatNumber(shopPrices.sell.apel)}
🍯 Madu:        Rp.${formatNumber(shopPrices.sell.fruits)}
🍄 Jamur:       Rp.${formatNumber(shopPrices.sell.mushrooms)}
🦴 Petfood:       Rp.${formatNumber(shopPrices.sell.petfood)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Minuman | Harga Beli*
🥤 Aqua:       Rp.${formatNumber(shopPrices.buy.aqua)}

*Minuman | Harga Jual*
🥤 Aqua:       Rp.${formatNumber(shopPrices.sell.aqua)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Weapon   | Harga Beli*
🧥 Armor:       Rp.${formatNumber(armorPrice)}
⚔️ Sword:       Rp.${formatNumber(swordPrice)}
🗡 Katana:       Rp.${formatNumber(katanaPrice)}
⛏️ Pickaxe:       Rp.${formatNumber(shopPrices.buy.pickaxe)}
🔫 Pistol:       Rp.${formatNumber(shopPrices.buy.pistol)}
🪡 Peluru:       Rp.${formatNumber(shopPrices.buy.peluru)}
▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰
*Fishing | Harga Beli*
🎣 Pancingan:       Rp.${formatNumber(shopPrices.buy.pancingan)}
🪱 Umpan:       Rp.${formatNumber(shopPrices.buy.umpan)}
`.trim();

        if (command === 'shop') {
            if (!jualbeli) return conn.sendMessage(m.chat.id, Kchat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });

            switch (jualbeli) {
            case 'buy':
                switch (_type) {
                    case 'potion':
                        if (user.money >= shopPrices.buy.potion * count) {
                            user.money -= shopPrices.buy.potion * count;
                            user.potion += count * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Potion dengan harga ${shopPrices.buy.potion * count} money\n\nGunakan potion dengan ketik: */use potion <jumlah>*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli ${count} Potion dengan harga ${shopPrices.buy.potion * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'diamond':
                        if (user.money >= shopPrices.buy.diamond * count) {
                            user.diamond += count * 1;
                            user.money -= shopPrices.buy.diamond * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Diamond dengan harga ${shopPrices.buy.diamond * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `money anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'common':
                        if (user.money >= shopPrices.buy.common * count) {
                            user.common += count * 1;
                            user.money -= shopPrices.buy.common * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Common crate dengan harga ${shopPrices.buy.common * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli ${count} Common crate dengan harga ${shopPrices.buy.common * count} money\n\nBuka crate dengan ketik: */open common*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'uncommon':
                        if (user.money >= shopPrices.buy.uncommon * count) {
                            user.uncommon += count * 1;
                            user.money -= shopPrices.buy.uncommon * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Uncommon crate dengan harga ${shopPrices.buy.uncommon * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli ${count} Uncommon crate dengan harga ${shopPrices.buy.uncommon * count} money\n\nBuka crate dengan ketik: */open uncommon*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'mythic':
                        if (user.money >= shopPrices.buy.mythic * count) {
                            user.mythic += count * 1;
                            user.money -= shopPrices.buy.mythic * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Mythic crate dengan harga ${shopPrices.buy.mythic * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli ${count} Mythic crate dengan harga ${shopPrices.buy.mythic * count} money\n\nBuka crate dengan ketik: */open mythic*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'legendary':
                        if (user.money >= shopPrices.buy.legendary * count) {
                            user.legendary += count * 1;
                            user.money -= shopPrices.buy.legendary * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Legendary crate dengan harga ${shopPrices.buy.legendary * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli ${count} Legendary crate dengan harga ${shopPrices.buy.legendary * count} money\n\nBuka crate dengan ketik: */open legendary*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'trash':
                        if (user.money >= shopPrices.buy.trash * count) {
                            user.trash += count * 1;
                            user.money -= shopPrices.buy.trash * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} trash dengan harga ${shopPrices.buy.trash * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} trash dengan harga ${shopPrices.buy.trash * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'gelas':
                        if (user.money >= shopPrices.buy.gelas * count) {
                            user.gelas += count * 1;
                            user.money -= shopPrices.buy.gelas * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} gelas dengan harga ${shopPrices.buy.gelas * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} gelas dengan harga ${shopPrices.buy.gelas * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'tiketcn':
                        if (user.money >= shopPrices.buy.tiketcn * count) {
                            user.tiketcn += count * 1;
                            user.money -= shopPrices.buy.tiketcn * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Tiketcn dengan harga ${shopPrices.buy.tiketcn * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} Tiketcn dengan harga ${shopPrices.buy.tiketcn * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'kaleng':
                        if (user.money >= shopPrices.buy.kaleng * count) {
                            user.kaleng += count * 1;
                            user.money -= shopPrices.buy.kaleng * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Kaleng dengan harga ${shopPrices.buy.kaleng * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} Kaleng dengan harga ${shopPrices.buy.kaleng * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'plastik':
                        if (user.money >= shopPrices.buy.plastik * count) {
                            user.plastik += count * 1;
                            user.money -= shopPrices.buy.plastik * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} plastik dengan harga ${shopPrices.buy.plastik * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} plastik dengan harga ${shopPrices.buy.plastik * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'kardus':
                        if (user.money >= shopPrices.buy.kardus * count) {
                            user.kardus += count * 1;
                            user.money -= shopPrices.buy.kardus * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Kardus dengan harga ${shopPrices.buy.kardus * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} Kardus dengan harga ${shopPrices.buy.kardus * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'botol':
                        if (user.money >= shopPrices.buy.botol * count) {
                            user.botol += count * 1;
                            user.money -= shopPrices.buy.botol * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Botol dengan harga ${shopPrices.buy.botol * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} botol dengan harga ${shopPrices.buy.botol * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'aerozine':
                        if (user.money >= shopPrices.buy.aerozine * count) {
                            user.aerozine += count * 1;
                            user.money -= shopPrices.buy.aerozine * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} aerozine dengan harga ${shopPrices.buy.aerozine * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} aerozine dengan harga ${shopPrices.buy.aerozine * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'sushi':
                        if (user.money >= shopPrices.buy.sushi * count) {
                            user.sushi += count * 1;
                            user.money -= shopPrices.buy.sushi * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} sushi dengan harga ${shopPrices.buy.sushi * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} sushi dengan harga ${shopPrices.buy.sushi * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'wood':
                        if (user.money >= shopPrices.buy.wood * count) {
                            user.wood += count * 1;
                            user.money -= shopPrices.buy.wood * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} wood dengan harga ${shopPrices.buy.wood * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} wood dengan harga ${shopPrices.buy.wood * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pisang':
                        if (user.money >= shopPrices.buy.pisang * count) {
                            user.pisang += count * 1;
                            user.money -= shopPrices.buy.pisang * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Pisang dengan harga ${shopPrices.buy.pisang * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} pisang dengan harga ${shopPrices.buy.pisang * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'anggur':
                        if (user.money >= shopPrices.buy.anggur * count) {
                            user.anggur += count * 1;
                            user.money -= shopPrices.buy.anggur * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Anggur dengan harga ${shopPrices.buy.anggur * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} anggur dengan harga ${shopPrices.buy.anggur * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'mangga':
                        if (user.money >= shopPrices.buy.mangga * count) {
                            user.mangga += count * 1;
                            user.money -= shopPrices.buy.mangga * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Mangga dengan harga ${shopPrices.buy.mangga * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} mangga dengan harga ${shopPrices.buy.mangga * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'jeruk':
                        if (user.money >= shopPrices.buy.jeruk * count) {
                            user.jeruk += count * 1;
                            user.money -= shopPrices.buy.jeruk * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Jeruk dengan harga ${shopPrices.buy.jeruk * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} jeruk dengan harga ${shopPrices.buy.jeruk * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'apel':
                        if (user.money >= shopPrices.buy.apel * count) {
                            user.apel += count * 1;
                            user.money -= shopPrices.buy.apel * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Apel dengan harga ${shopPrices.buy.apel * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} apel dengan harga ${shopPrices.buy.apel * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'bibitpisang':
                        if (user.money >= shopPrices.buy.bibitpisang * count) {
                            user.bibitpisang += count * 1;
                            user.money -= shopPrices.buy.bibitpisang * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Bibit Pisang dengan harga ${shopPrices.buy.bibitpisang * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} bibit pisang dengan harga ${shopPrices.buy.bibitpisang * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'bibitanggur':
                        if (user.money >= shopPrices.buy.bibitanggur * count) {
                            user.bibitanggur += count * 1;
                            user.money -= shopPrices.buy.bibitanggur * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Bibit Anggur dengan harga ${shopPrices.buy.bibitanggur * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} bibit anggur dengan harga ${shopPrices.buy.bibitanggur * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'bibitmangga':
                        if (user.money >= shopPrices.buy.bibitmangga * count) {
                            user.bibitmangga += count * 1;
                            user.money -= shopPrices.buy.bibitmangga * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Bibit Mangga dengan harga ${shopPrices.buy.bibitmangga * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} bibit mangga dengan harga ${shopPrices.buy.bibitmangga * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'bibitjeruk':
                        if (user.money >= shopPrices.buy.bibitjeruk * count) {
                            user.bibitjeruk += count * 1;
                            user.money -= shopPrices.buy.bibitjeruk * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Bibit Jeruk dengan harga ${shopPrices.buy.bibitjeruk * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} bibit jeruk dengan harga ${shopPrices.buy.bibitjeruk * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'bibitapel':
                        if (user.money >= shopPrices.buy.bibitapel * count) {
                            user.bibitapel += count * 1;
                            user.money -= shopPrices.buy.bibitapel * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Bibit Apel dengan harga ${shopPrices.buy.bibitapel * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} bibit apel dengan harga ${shopPrices.buy.bibitapel * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'gardenboxs':
                        if (user.money >= shopPrices.buy.gardenboxs * count) {
                            user.gardenboxs += count * 1;
                            user.money -= shopPrices.buy.gardenboxs * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Gardenboxs dengan harga ${shopPrices.buy.gardenboxs * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} gardenboxs dengan harga ${shopPrices.buy.gardenboxs * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'berlian':
                        if (user.money >= shopPrices.buy.berlian * count) {
                            user.berlian += count * 1;
                            user.money -= shopPrices.buy.berlian * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Berlian dengan harga ${shopPrices.buy.berlian * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} berlian dengan harga ${shopPrices.buy.berlian * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'gold':
                        if (user.money >= shopPrices.buy.gold * count) {
                            user.gold += count * 1;
                            user.money -= shopPrices.buy.gold * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} gold dengan harga ${shopPrices.buy.gold * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} gold dengan harga ${shopPrices.buy.gold * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pet':
                        if (user.money >= shopPrices.buy.pet * count) {
                            user.pet += count * 1;
                            user.money -= shopPrices.buy.pet * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Pet Random dengan harga ${shopPrices.buy.pet * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} pet random dengan harga ${shopPrices.buy.pet * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'limit':
                        if (user.money >= shopPrices.buy.limit * count) {
                            user.limit += count * 1;
                            user.money -= shopPrices.buy.limit * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Limit dengan harga ${shopPrices.buy.limit * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} limit dengan harga ${shopPrices.buy.limit * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'cupon':
                        if (user.tiketcoin >= shopPrices.buy.tiketcoin * count) {
                            user.cupon += count * 1;
                            user.tiketcoin -= shopPrices.buy.tiketcoin * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} cupon dengan harga ${shopPrices.buy.tiketcoin * count} Tiketcoin`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Tiketcoin anda tidak cukup untuk membeli ${count} cupon dengan harga ${shopPrices.buy.tiketcoin * count} Tiketcoin\n\nCara mendapatkan tiketcoin, anda harus memainkan semua fitur game..`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'petfood':
                        if (user.money >= shopPrices.buy.petfood * count) {
                            user.petfood += count * 1;
                            user.money -= shopPrices.buy.petfood * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Makanan Pet dengan harga ${shopPrices.buy.petfood * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} makanan pet dengan harga ${shopPrices.buy.petfood * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'tiketm':
                        if (user.money >= shopPrices.buy.healtmonster * count) {
                            user.healtmonster += count * 1;
                            user.money -= shopPrices.buy.healtmonster * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} TiketM dengan harga ${shopPrices.buy.healtmonster * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} tiketm dengan harga ${shopPrices.buy.healtmonster * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'aqua':
                        if (user.money >= shopPrices.buy.aqua * count) {
                            user.aqua += count * 1;
                            user.money -= shopPrices.buy.aqua * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Aqua dengan harga ${shopPrices.buy.aqua * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} aqua dengan harga ${shopPrices.buy.aqua * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'coal':
                        if (user.money >= shopPrices.buy.coal * count) {
                            user.coal += count * 1;
                            user.money -= shopPrices.buy.coal * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} coal dengan harga ${shopPrices.buy.coal * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} coal dengan harga ${shopPrices.buy.coal * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'iron':
                        if (user.money >= shopPrices.buy.iron * count) {
                            user.iron += count * 1;
                            user.money -= shopPrices.buy.iron * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Iron dengan harga ${shopPrices.buy.iron * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} iron dengan harga ${shopPrices.buy.iron * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'string':
                        if (user.money >= shopPrices.buy.string * count) {
                            user.string += count * 1;
                            user.money -= shopPrices.buy.string * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} String dengan harga ${shopPrices.buy.string * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} string dengan harga ${shopPrices.buy.string * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'rock':
                        if (user.money >= shopPrices.buy.rock * count) {
                            user.rock += count * 1;
                            user.money -= shopPrices.buy.rock * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} rock dengan harga ${shopPrices.buy.rock * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} rock dengan harga ${shopPrices.buy.rock * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'emerald':
                        if (user.money >= shopPrices.buy.emerald * count) {
                            user.emerald += count * 1;
                            user.money -= shopPrices.buy.emerald * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} emerald dengan harga ${shopPrices.buy.emerald * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} emerald dengan harga ${shopPrices.buy.emerald * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'madu':
                        if (user.money >= shopPrices.buy.fruits * count) {
                            user.fruits += count * 1;
                            user.money -= shopPrices.buy.fruits * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} madu dengan harga ${shopPrices.buy.fruits * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} madu dengan harga ${shopPrices.buy.fruits * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'bulu':
                        if (user.money >= shopPrices.buy.feathers * count) {
                            user.feathers += count * 1;
                            user.money -= shopPrices.buy.feathers * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} bulu dengan harga ${shopPrices.buy.feathers * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} bulu dengan harga ${shopPrices.buy.feathers * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'kristal':
                        if (user.money >= shopPrices.buy.crystal * count) {
                            user.crystal += count * 1;
                            user.money -= shopPrices.buy.crystal * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} kristal dengan harga ${shopPrices.buy.crystal * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} kristal dengan harga ${shopPrices.buy.crystal * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'herbal':
                        if (user.money >= shopPrices.buy.herbs * count) {
                            user.herbs += count * 1;
                            user.money -= shopPrices.buy.herbs * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} tanaman herbal dengan harga ${shopPrices.buy.herbs * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} tanaman herbal dengan harga ${shopPrices.buy.herbs * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'jamur':
                        if (user.money >= shopPrices.buy.mushrooms * count) {
                            user.mushrooms += count * 1;
                            user.money -= shopPrices.buy.mushrooms * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} jamur dengan harga ${shopPrices.buy.mushrooms * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} jamur dengan harga ${shopPrices.buy.mushrooms * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pistol':
                        if (user.pistol == 1) return conn.sendMessage(m.chat.id, `Kamu sudah memiliki Pistol!\nJika butuh peluru, gunakan */shop buy peluru <jumlah>*`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        if (user.money >= shopPrices.buy.pistol) {
                            user.peluru += 50;
                            user.pistol += 1;
                            user.money -= shopPrices.buy.pistol * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli pistol dengan harga ${shopPrices.buy.pistol} money\nFree +50 Peluru`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli pistol dengan harga ${shopPrices.buy.pistol} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pickaxe':
                        if (user.pickaxe == 1) return conn.sendMessage(m.chat.id, 'Kamu Sudah Memiliki Pickaxe', { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        if (user.money >= shopPrices.buy.pickaxe) {
                            user.pickaxe += 1;
                            user.money -= shopPrices.buy.pickaxe * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli pickaxe dengan harga ${shopPrices.buy.pickaxe} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli pickaxe dengan harga ${shopPrices.buy.pickaxe} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'peluru':
                        if (user.money >= shopPrices.buy.peluru * count) {
                            user.peluru += count * 1;
                            user.money -= shopPrices.buy.peluru * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} peluru dengan harga ${shopPrices.buy.peluru * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli ${count} peluru dengan harga ${shopPrices.buy.peluru * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'umpan':
                        if (user.money >= shopPrices.buy.umpan * count) {
                            user.umpan += count * 1;
                            user.money -= shopPrices.buy.umpan * count;
                            conn.sendMessage(m.chat.id, `Succes membeli ${count} Umpan dengan harga ${shopPrices.buy.umpan * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat, `Uang anda tidak cukup untuk membeli ${count} umpan dengan harga ${shopPrices.buy.umpan * count} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pancingan':
                        if (user.pancingan == 1) return conn.sendMessage(m.chat.id, 'Kamu Sudah Memilik Pancingan', { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        if (user.money >= shopPrices.buy.pancingan) {
                            user.pancingan += 1;
                            user.money -= shopPrices.buy.pancingan * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli Pancingan dengan harga ${shopPrices.buy.pancingan} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli pancingan dengan harga ${shopPrices.buy.pancingan} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'sword':
                        if (user.sword >= 5) return conn.sendMessage(m.chat.id, 'Untuk membeli level sword yang lebih tinggi pergi ke *.mistmoneyhop*', { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        if (user.money > swordPrice) {
                            user.sword += 1;
                            user.sworddurability += 50;
                            user.money -= swordPrice * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli sword seharga ${swordPrice} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `uang mu tidak cukup untuk membeli sword seharga ${swordPrice} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'katana':
                        if (user.katana == 5) return conn.sendMessage(m.chat.id, 'katana sudah *Level Max*', { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        if (user.money > katanaPrice) {
                            user.katana += 1;
                            user.katanadurability += 50;
                            user.money -= katanaPrice * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli katana seharga ${katanaPrice} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `uang mu tidak cukup untuk membeli katana seharga ${katanaPrice} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'armor':
                        if (user.armor >= 5) return conn.sendMessage(m.chat.id, 'Untuk membeli level armor yang lebih tinggi pergi ke *.mistmoneyhop*', { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        if (user.money > armorPrice) {
                            user.armor += 1;
                            user.armordurability += 50;
                            user.money -= armorPrice * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli armor seharga ${armorPrice} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `uang mu tidak cukup untuk membeli armor seharga ${armorPrice} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'shield':
                        if (user.shield == 1) return conn.sendMessage(m.chat.id, 'Shield kamu masih aktif', { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        if (user.money >= shopPrices.buy.shield) {
                            user.shield += 1;
                            user.shieldDurability += 50;
                            user.money -= shopPrices.buy.shield * 1;
                            conn.sendMessage(m.chat.id, `Succes membeli shield dengan harga ${shopPrices.buy.shield} money\n\nSekarang uang mu di dompet aman`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uang anda tidak cukup untuk membeli shield dengan harga ${shopPrices.buy.shield} money`.trim(), { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    default:
                        return conn.sendMessage(m.chat.id, Kchat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                await saveDatabase(db);
                break;
            case 'sell':
                switch (_type) {
                    case 'potion':
                        if (user.potion >= count * 1) {
                            user.money += shopPrices.sell.potion * count;
                            user.potion -= count * 1;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} Potion dengan harga ${shopPrices.sell.potion * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Potion kamu tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'common':
                        if (user.common >= count * 1) {
                            user.money += shopPrices.sell.common * count;
                            user.common -= count * 1;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} Common Crate dengan harga ${shopPrices.sell.common * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Common Crate kamu tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'uncommon':
                        if (user.uncommon >= count * 1) {
                            user.money += shopPrices.sell.uncommon * count;
                            user.uncommon -= count * 1;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} Uncommon Crate dengan harga ${shopPrices.sell.uncommon * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Uncommon Crate kamu tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'mythic':
                        if (user.mythic >= count * 1) {
                            user.money += shopPrices.sell.mythic * count;
                            user.mythic -= count * 1;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} Mythic Crate dengan harga ${shopPrices.sell.mythic * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Mythic Crate kamu tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'legendary':
                        if (user.legendary >= count * 1) {
                            user.money += shopPrices.sell.legendary * count;
                            user.legendary -= count * 1;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} Legendary Crate dengan harga ${shopPrices.sell.legendary * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Legendary Crate kamu tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'trash':
                        if (user.trash >= count * 1) {
                            user.trash -= count * 1;
                            user.money += shopPrices.sell.trash * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} trash, dan anda mendapatkan ${shopPrices.sell.trash * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `trash anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'gelas':
                        if (user.gelas >= count * 1) {
                            user.gelas -= count * 1;
                            user.money += shopPrices.sell.gelas * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} gelas, dan anda mendapatkan ${shopPrices.sell.gelas * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `gelas anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'plastik':
                        if (user.plastik >= count * 1) {
                            user.plastik -= count * 1;
                            user.money += shopPrices.sell.plastik * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} plastik, dan anda mendapatkan ${shopPrices.sell.plastik * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `plastik anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'kaleng':
                        if (user.kaleng >= count * 1) {
                            user.kaleng -= count * 1;
                            user.money += shopPrices.sell.kaleng * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} kaleng, dan anda mendapatkan ${shopPrices.sell.kaleng * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Kaleng anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'kardus':
                        if (user.kardus >= count * 1) {
                            user.kardus -= count * 1;
                            user.money += shopPrices.sell.kardus * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} kardus, dan anda mendapatkan ${shopPrices.sell.kardus * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Kardus anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'botol':
                        if (user.botol >= count * 1) {
                            user.botol -= count * 1;
                            user.money += shopPrices.sell.botol * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} botol, dan anda mendapatkan ${shopPrices.sell.botol * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Botol anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'aerozine':
                        if (user.aerozine >= count * 1) {
                            user.aerozine -= count * 1;
                            user.money += shopPrices.sell.aerozine * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} aerozine, dan anda mendapatkan ${shopPrices.sell.aerozine * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `aerozine anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'wood':
                        if (user.wood >= count * 1) {
                            user.wood -= count * 1;
                            user.money += shopPrices.sell.wood * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} wood, dan anda mendapatkan ${shopPrices.sell.wood * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `wood anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pisang':
                        if (user.pisang >= count * 1) {
                            user.pisang -= count * 1;
                            user.money += shopPrices.sell.pisang * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} pisang, dan anda mendapatkan ${shopPrices.sell.pisang * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Pisang anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'anggur':
                        if (user.anggur >= count * 1) {
                            user.anggur -= count * 1;
                            user.money += shopPrices.sell.anggur * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} anggur, dan anda mendapatkan ${shopPrices.sell.anggur * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Anggur anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'mangga':
                        if (user.mangga >= count * 1) {
                            user.mangga -= count * 1;
                            user.money += shopPrices.sell.mangga * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} mangga, dan anda mendapatkan ${shopPrices.sell.mangga * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Mangga anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'jeruk':
                        if (user.jeruk >= count * 1) {
                            user.jeruk -= count * 1;
                            user.money += shopPrices.sell.jeruk * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} jeruk, dan anda mendapatkan ${shopPrices.sell.jeruk * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Jeruk anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'apel':
                        if (user.apel >= count * 1) {
                            user.apel -= count * 1;
                            user.money += shopPrices.sell.apel * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} apel, dan anda mendapatkan ${shopPrices.sell.apel * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Apel anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                   case 'berlian':
                        if (user.berlian >= count * 1) {
                            user.berlian -= count * 1;
                            user.money += shopPrices.sell.berlian * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} berlian, dan anda mendapatkan ${shopPrices.sell.berlian * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Berlian anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                   case 'gold':
                        if (user.gold >= count * 1) {
                            user.gold -= count * 1;
                            user.money += shopPrices.sell.gold * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} gold , dan anda mendapatkan ${shopPrices.sell.gold * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `gold anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pet':
                        if (user.pet >= count * 1) {
                            user.pet -= count * 1;
                            user.money += shopPrices.sell.pet * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} pet random, dan anda mendapatkan ${shopPrices.sell.pet * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Pet Random anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'petfood':
                        if (user.petfood >= count * 1) {
                            user.petfood -= count * 1;
                            user.money += shopPrices.sell.petfood * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} makanan pet, dan anda mendapatkan ${shopPrices.sell.petfood * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Makanan pet anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'aqua':
                        if (user.aqua >= count * 1) {
                            user.aqua -= count * 1;
                            user.money += shopPrices.sell.aqua * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} aqua, dan anda mendapatkan ${shopPrices.sell.aqua * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Aqua anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'coal':
                        if (user.coal >= count * 1) {
                            user.coal -= count * 1;
                            user.money += shopPrices.sell.coal * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} coal, dan anda mendapatkan ${shopPrices.sell.coal * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `coal anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'pancingan':
                        if (user.pancingan >= count * 1) {
                            user.pancingan -= count * 1;
                            user.money += shopPrices.sell.pancingan * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} pancingan, dan anda mendapatkan ${shopPrices.sell.pancingan * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Pancingan anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'iron':
                        if (user.iron >= count * 1) {
                            user.iron -= count * 1;
                            user.money += shopPrices.sell.iron * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} Iron, dan anda mendapatkan ${shopPrices.sell.iron * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Iron anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'string':
                        if (user.string >= count * 1) {
                            user.string -= count * 1;
                            user.money += shopPrices.sell.string * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} string, dan anda mendapatkan ${shopPrices.sell.string * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `String anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'rock':
                        if (user.rock >= count * 1) {
                            user.rock -= count * 1;
                            user.money += shopPrices.sell.rock * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} rock, dan anda mendapatkan ${shopPrices.sell.rock * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `rock anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'emerald':
                        if (user.emerald >= count * 1) {
                            user.emerald -= count * 1;
                            user.money += shopPrices.sell.emerald * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} emerald, dan anda mendapatkan ${shopPrices.sell.emerald * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `emerald anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'jamur':
                        if (user.mushrooms >= count * 1) {
                            user.mushrooms -= count * 1;
                            user.money += shopPrices.sell.mushrooms * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} jamur, dan anda mendapatkan ${shopPrices.sell.mushrooms * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `jamur anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'herbal':
                        if (user.herbs >= count * 1) {
                            user.herbs -= count * 1;
                            user.money += shopPrices.sell.herbs * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} tanaman herbal, dan anda mendapatkan ${shopPrices.sell.herbs * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `tanaman herbal anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'kristal':
                        if (user.crystal >= count * 1) {
                            user.crystal -= count * 1;
                            user.money += shopPrices.sell.crystal * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} kristal, dan anda mendapatkan ${shopPrices.sell.crystal * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `kristal anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'bulu':
                        if (user.feathers >= count * 1) {
                            user.feathers -= count * 1;
                            user.money += shopPrices.sell.feathers * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} bulu, dan anda mendapatkan ${shopPrices.sell.feathers * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `bulu anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'madu':
                        if (user.fruits >= count * 1) {
                            user.fruits -= count * 1;
                            user.money += shopPrices.sell.fruits * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} madu, dan anda mendapatkan ${shopPrices.sell.fruits * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `madu anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    case 'diamond':
                        if (user.diamond >= count * 1) {
                            user.diamond -= count * 1;
                            user.money += shopPrices.sell.diamond * count;
                            conn.sendMessage(m.chat.id, `Succes menjual ${count} Diamond, dan anda mendapatkan ${shopPrices.sell.diamond * count} money`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        } else conn.sendMessage(m.chat.id, `Diamond anda tidak cukup`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                        break;
                    default:
                        return conn.sendMessage(m.chat.id, Kchat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                }
                await saveDatabase(db);
                break;
            default:
                return conn.sendMessage(m.chat.id, Kchat, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
            }
        }
    } catch (e) {
        console.error("Error in shop plugin:", e);
        return conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan pada bot: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ['shop <sell|buy> <args>'];
handler.tags = ['rpg'];
handler.command = ['shop'];
handler.limit = false;
handler.group = true;
handler.rpg = true;

export default handler;
