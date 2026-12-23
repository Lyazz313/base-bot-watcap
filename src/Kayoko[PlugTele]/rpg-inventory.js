import fs from 'fs/promises';
import path from 'path';

// Mendefinisikan path ke database
const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');

// Konstanta untuk batasan karakter Telegram
const MAX_MESSAGE_LENGTH = 4000;

// Fungsi untuk memuat database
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

// Fungsi untuk menyimpan database
async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

const handler = async ({ conn, m, usedPrefix, command }) => {
    const userId = m.from.id.toString();
    const db = await loadDatabase();

    // Pengecekan pendaftaran
    if (!db[userId] || !db[userId].registered) {
        return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah *${usedPrefix}daftar nama.umur*.`, {
            reply_to_message_id: m.message_id
        });
    }

    const user = db[userId];
    const initialProps = {
        health: 100, balance: 0, armor: 0, armordurability: 0, viewers: 0, like: 0, subscribers: 0, tiketcn: 0, pistol: 0, peluru: 0,
        sworddurability: 0, katanadurability: 0, katana: 0, pet: 0, kucing: 0, anakkucing: 0, rubah: 0, anakrubah: 0, serigala: 0,
        anakserigala: 0, naga: 0, anaknaga: 0, anjing: 0, anakanjing: 0, kuda: 0, anakkuda: 0, phonix: 0, anakphonix: 0, griffin: 0,
        anakgriffin: 0, kyubi: 0, anakkyubi: 0, centaur: 0, anakcentaur: 0, warn: 0, diamond: 0, trash: 0, ayambakar: 0, lelebakar: 0,
        aqua: 0, ayamgoreng: 0, rendang: 0, steak: 0, babipanggang: 0, gulaiayam: 0, oporayam: 0, vodka: 0, sushi: 0, bandage: 0,
        ganja: 0, soda: 0, roti: 0, ikanbakar: 0, nilabakar: 0, bawalbakar: 0, udangbakar: 0, pausbakar: 0, kepitingbakar: 0, wood: 0,
        coal: 0, rock: 0, emerald: 0, gold: 0, potion: 0, common: 0, uncommon: 0, mythic: 0, petfood: 0, legendary: 0, gardenboxs: 0,
        superior: 0, cupon: 0, stamina: 100, level: 0, money: 0, exp: 0, atm: 0, arlok: 0, limit: 0, glimit: 0, sampah: 0, iron: 0,
        sword: 0, string: 0, umpan: 0, apel: 0, jeruk: 0, anggur: 0, mangga: 0, pisang: 0, banteng: 0, harimau: 0, gajah: 0, kambing: 0,
        panda: 0, buaya: 0, kerbau: 0, sapi: 0, monyet: 0, babihutan: 0, babi: 0, ayam: 0, bibitapel: 0, bibitjeruk: 0, bibitpisang: 0,
        bibitanggur: 0, bibitmangga: 0, hiu: 0, paus: 0, orca: 0, dory: 0, lumba: 0, fruits: 0, buntal: 0, gurita: 0, cumi: 0, udang: 0,
        lobster: 0, kepiting: 0, tiketcoin: 0, tiketm: 0, hero: 0, exphero: 0, botol: 0, aerozine: 0, kaleng: 0, kardus: 0, gelas: 0,
        plastik: 0, ramuan: 0, pancingan: 0, pickaxe: 0, pickaxedurability: 0, pancingandurability: 0, herbs: 0, crystal: 0, feathers: 0,
        mushrooms: 0, shield: 0, shieldDurability: 0, role: 'Newbie', skill: 'Tidak ada', attack: 0, damage: 0, bank: 0, nasi: 0,
        mie: 0, sate: 0, burger: 0, pizza: 0, bakso: 0, soto: 0, ramen: 0, kebab: 0, kentang: 0, eskrim: 0, banned: false
    };

    Object.keys(initialProps).forEach(key => {
        if (typeof user[key] === 'undefined') {
            user[key] = initialProps[key];
        }
    });

    await saveDatabase(db);
    
    const name = user.name || (m.from.first_name || 'Pengguna');
    
    const getItemLevelName = (itemType, level) => {
        if (level === 0) return 'Tidak Punya';
        switch (itemType) {
            case 'hero': return `Level ${level}` + (level >= 20 ? ' (MAX)' : '');
            case 'pet': return `Level ${level}` + (level >= 15 ? ' (MAX)' : '');
            case 'armor':
                const armorNames = ['Leather Armor', 'Iron Armor', 'Gold Armor', 'Diamond Armor', 'Netherite Armor', 'Dragonplate Armor', 'Celestial Armor', 'Stormbringer Armor'];
                return armorNames[level - 1] || `Level ${level}`;
            case 'sword':
                const swordNames = ['Wooden Sword', 'Iron Sword', 'Gold Sword', 'Diamond Sword', 'Netherite Sword', 'Shadowbane Sword', 'Stormbringer Sword', 'Excalibur Sword'];
                return swordNames[level - 1] || `Level ${level}`;
            case 'katana':
                const katanaNames = ['Fubuki Katana', 'Koyuki Katana', 'Mizore Katana', 'Shigure Katana', 'Yukikaze Katana'];
                return katanaNames[level - 1] || `Level ${level}`;
            case 'pistol': case 'pickaxe': case 'pancingan': case 'shield':
                return level > 0 ? 'Ada ✅' : 'Tidak Punya ❌';
            default: return 'Tidak Punya';
        }
    };

    const maxHealthByArmorLevel = [100, 500, 550, 600, 650, 700, 750, 900, 1200, 1500, 1700];
    const userMaxHealth = maxHealthByArmorLevel[user.armor] || 100;
    const maxDurability = (level, base) => level * base;

    let fullInventoryCaption = `
🌷 *INVENTORI KAMU, KAK ${name.toUpperCase()}!* 🌷
----------------------------------------
🌟 *PLAYER STATS*
❤️ Health:    *${user.health.toLocaleString()}* / *${userMaxHealth.toLocaleString()}*
🌀 Stamina:   *${user.stamina.toLocaleString()}* / *250*
⚡ EXP:       *${user.exp.toLocaleString()}*
⚔️ Attack:    *${user.attack.toLocaleString()}*
💥 Damage:    *${user.damage.toLocaleString()}*
📈 Level:     *${user.level.toLocaleString()}*
👑 Role:      *${user.role}*
🎯 Skill:     *${user.skill}*
⚠️ Warn:      *${user.warn.toLocaleString()}*
🚫 Banned:    *${user.banned ? 'Ya ✅' : 'Tidak ❌'}*
----------------------------------------

🏛 *FINANCIAL STATS*
💰 Money:     *Rp ${user.money.toLocaleString('id-ID')}*
🏦 Bank:      *Rp ${user.bank.toLocaleString('id-ID')}*
🪙 Balance:   *Bc. ${user.balance.toLocaleString()}*
🔖 Limit:     *${user.limit.toLocaleString()}*
🎟️ G-Limit:   *${user.glimit.toLocaleString()}*
----------------------------------------

🛠 *EQUIPMENT & WEAPON*
🧥 Armor:    *${getItemLevelName('armor', user.armor)}*
╰╼ Durability: *${user.armordurability.toLocaleString()}* / *${maxDurability(user.armor, 50)}*
⚔️ Sword:    *${getItemLevelName('sword', user.sword)}*
╰╼ Durability: *${user.sworddurability.toLocaleString()}* / *${maxDurability(user.sword, 50)}*
🗡️ Katana:   *${getItemLevelName('katana', user.katana)}*
╰╼ Durability: *${user.katanadurability.toLocaleString()}* / *${maxDurability(user.katana, 50)}*
🔫 Pistol:   *${getItemLevelName('pistol', user.pistol)}*
╰╼ Peluru:   *${user.peluru.toLocaleString()}*
⛏️ Pickaxe:  *${getItemLevelName('pickaxe', user.pickaxe)}*
╰╼ Durability: *${user.pickaxedurability.toLocaleString()}* / *40*
🎣 Pancingan: *${getItemLevelName('pancingan', user.pancingan)}*
╰╼ Durability: *${user.pancingandurability.toLocaleString()}* / *250*
🪱 Umpan:    *${user.umpan.toLocaleString()}*
🛡 Shield:   *${getItemLevelName('shield', user.shield)}*
╰╼ Tersisa:  *${user.shieldDurability.toLocaleString()}* / *50*
----------------------------------------

👑 *HERO & PETS*
🤺 My Hero: *${getItemLevelName('hero', user.hero)}*
╰╼ Hero EXP: *${user.exphero.toLocaleString()}*
🐕‍🦺 Pet Random: *${user.pet.toLocaleString()}*
🐱 Kucing: *${getItemLevelName('pet', user.kucing)}* (Exp: ${user.anakkucing.toLocaleString()})
🐕 Anjing: *${getItemLevelName('pet', user.anjing)}* (Exp: ${user.anakanjing.toLocaleString()})
🐎 Kuda: *${getItemLevelName('pet', user.kuda)}* (Exp: ${user.anakkuda.toLocaleString()})
🦊 Rubah: *${getItemLevelName('pet', user.rubah)}* (Exp: ${user.anakrubah.toLocaleString()})
🐉 Naga: *${getItemLevelName('pet', user.naga)}* (Exp: ${user.anaknaga.toLocaleString()})
🦁 Griffin: *${getItemLevelName('pet', user.griffin)}* (Exp: ${user.anakgriffin.toLocaleString()})
🐺 Serigala: *${getItemLevelName('pet', user.serigala)}* (Exp: ${user.anakserigala.toLocaleString()})
🐦 Phoenix: *${getItemLevelName('pet', user.phonix)}* (Exp: ${user.anakphonix.toLocaleString()})
🦊 Kyubi: *${getItemLevelName('pet', user.kyubi)}* (Exp: ${user.anakkyubi.toLocaleString()})
🐴 Centaur: *${getItemLevelName('pet', user.centaur)}* (Exp: ${user.anakcentaur.toLocaleString()})
----------------------------------------

📦 *INVENTORI MATERIAL*
💎 Diamond:   *${user.diamond.toLocaleString()}*
💚 Emerald:   *${user.emerald.toLocaleString()}*
🪙 Gold:      *${user.gold.toLocaleString()}*
⚙️ Iron:      *${user.iron.toLocaleString()}*
🪵 Wood:      *${user.wood.toLocaleString()}*
🪨 Rock:      *${user.rock.toLocaleString()}*
⚫ Coal:      *${user.coal.toLocaleString()}*
🧶 String:    *${user.string.toLocaleString()}*
🧊 Kristal:   *${user.crystal.toLocaleString()}*
🪶 Feathers:  *${user.feathers.toLocaleString()}*
🌿 Herbal:    *${user.herbs.toLocaleString()}*
🍄 Jamur:     *${user.mushrooms.toLocaleString()}*
🗑️ Trash:     *${user.trash.toLocaleString()}*
📦 Common:    *${user.common.toLocaleString()}*
🎁 Uncommon:  *${user.uncommon.toLocaleString()}*
🔮 Mythic:    *${user.mythic.toLocaleString()}*
🏆 Legendary: *${user.legendary.toLocaleString()}*
🎁 Gardenboxs: *${user.gardenboxs.toLocaleString()}*
✨ Superior:  *${user.superior.toLocaleString()}*
🎫 Tiket Coin: *${user.tiketcoin.toLocaleString()}*
🎫 Tiket Monster: *${user.tiketm.toLocaleString()}*
🎟️ Kupon:     *${user.cupon.toLocaleString()}*
----------------------------------------

🍎 *INVENTORI BUAH & MAKANAN*
🍌 Pisang:      *${user.pisang.toLocaleString()}*
🍇 Anggur:      *${user.anggur.toLocaleString()}*
🥭 Mangga:      *${user.mangga.toLocaleString()}*
🍊 Jeruk:       *${user.jeruk.toLocaleString()}*
🍎 Apel:        *${user.apel.toLocaleString()}*
🍣 Sushi:       *${user.sushi.toLocaleString()}*
🍖 Ayam Bakar:  *${user.ayambakar.toLocaleString()}*
🍗 Ayam Goreng: *${user.ayamgoreng.toLocaleString()}*
🥩 Steak:       *${user.steak.toLocaleString()}*
🐟 Ikan Bakar:  *${user.ikanbakar.toLocaleString()}*
🐟 Lele Bakar:  *${user.lelebakar.toLocaleString()}*
🍚 Nasi:        *${user.nasi.toLocaleString()}*
🍞 Roti:        *${user.roti.toLocaleString()}*
🍜 Mie:         *${user.mie.toLocaleString()}*
🍢 Sate:        *${user.sate.toLocaleString()}*
🍔 Burger:      *${user.burger.toLocaleString()}*
🍕 Pizza:       *${user.pizza.toLocaleString()}*
🍛 Rendang:     *${user.rendang.toLocaleString()}*
🍲 Bakso:       *${user.bakso.toLocaleString()}*
🥣 Soto:        *${user.soto.toLocaleString()}*
🍜 Ramen:       *${user.ramen.toLocaleString()}*
🥙 Kebab:       *${user.kebab.toLocaleString()}*
🍟 Kentang:     *${user.kentang.toLocaleString()}*
🍦 Es Krim:     *${user.eskrim.toLocaleString()}*
🍖 Babi Panggang: *${user.babipanggang.toLocaleString()}*
🐔 Gulai Ayam:  *${user.gulaiayam.toLocaleString()}*
🥚 Opor Ayam:   *${user.oporayam.toLocaleString()}*
🍯 Madu:        *${user.fruits.toLocaleString()}*
🦴 Petfood:     *${user.petfood.toLocaleString()}*
----------------------------------------

🍹 *INVENTORI MINUMAN*
🥤 Aqua:        *${user.aqua.toLocaleString()}*
🥃 Vodka:       *${user.vodka.toLocaleString()}*
🍾 Soda:        *${user.soda.toLocaleString()}*
----------------------------------------

🌱 *BIBIT BUAH*
🌾 Bibit Apel:    *${user.bibitapel.toLocaleString()}*
🌾 Bibit Jeruk:   *${user.bibitjeruk.toLocaleString()}*
🌾 Bibit Pisang:  *${user.bibitpisang.toLocaleString()}*
🌾 Bibit Anggur:  *${user.anggur.toLocaleString()}*
🌾 Bibit Mangga:  *${user.mangga.toLocaleString()}*
----------------------------------------

🐄 *INVENTORI HEWAN TERNAK*
🐂 Banteng:     *${user.banteng.toLocaleString()}*
🐅 Harimau:     *${user.harimau.toLocaleString()}*
🐘 Gajah:       *${user.gajah.toLocaleString()}*
🐐 Kambing:     *${user.kambing.toLocaleString()}*
🐼 Panda:       *${user.panda.toLocaleString()}*
🐊 Buaya:       *${user.buaya.toLocaleString()}*
🐃 Kerbau:      *${user.kerbau.toLocaleString()}*
🐄 Sapi:        *${user.sapi.toLocaleString()}*
🐒 Monyet:      *${user.monyet.toLocaleString()}*
🐗 Babi Hutan:  *${user.babihutan.toLocaleString()}*
🐖 Babi:        *${user.babi.toLocaleString()}*
🐔 Ayam:        *${user.ayam.toLocaleString()}*
----------------------------------------

🐟 *INVENTORI IKAN*
🦈 Hiu:         *${user.hiu.toLocaleString()}*
🐋 Paus:        *${user.paus.toLocaleString()}*
🐳 Orca:        *${user.orca.toLocaleString()}*
🐬 Dory:        *${user.dory.toLocaleString()}*
🐬 Lumba-Lumba: *${user.lumba.toLocaleString()}*
🐡 Buntal:      *${user.buntal.toLocaleString()}*
🐙 Gurita:      *${user.gurita.toLocaleString()}*
🦑 Cumi:        *${user.cumi.toLocaleString()}*
🦐 Udang:       *${user.udang.toLocaleString()}*
🦞 Lobster:     *${user.lobster.toLocaleString()}*
🦀 Kepiting:    *${user.kepiting.toLocaleString()}*
----------------------------------------

> © ${global.namebot || 'Bot'} 2025 ✨`.trim();
    
    if (fullInventoryCaption.length > MAX_MESSAGE_LENGTH) {
        fullInventoryCaption = fullInventoryCaption.substring(0, MAX_MESSAGE_LENGTH - 50) + `\n...\n\n_Pesan terpotong karena terlalu panjang. Silakan hubungi developer untuk solusi yang lebih baik._`;
    }

    await conn.sendMessage(m.chat.id, fullInventoryCaption, {
        parse_mode: 'Markdown',
        reply_to_message_id: m.message_id
    });
};

handler.help = ['inventory'];
handler.tags = ['rpg'];
handler.command = ['inv', 'inventory', '🪪'];
handler.group = true;
handler.rpg = true;

export default handler;