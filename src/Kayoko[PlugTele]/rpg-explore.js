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

    let user = db[userId];
    const tag = '@' + m.from.username; // Menggunakan username untuk tag

    // Inisialisasi properti yang mungkin belum ada
    if (typeof user.sand === 'undefined') user.sand = 0;
    if (typeof user.lastbunga === 'undefined') user.lastbunga = 0;
    if (typeof user.money === 'undefined') user.money = 0;
    if (typeof user.exp === 'undefined') user.exp = 0;
    if (typeof user.diamond === 'undefined') user.diamond = 0;
    if (typeof user.uncommon === 'undefined') user.uncommon = 0;
    await saveDatabase(db);
      
    let totalEksplorasi = user.sand;
    let ekplorasiFormatted = totalEksplorasi.toLocaleString('en-US');
    let title = '';
    if (totalEksplorasi >= 1000) {
      title = 'Sang Legenda';
    } else if (totalEksplorasi >= 100) {
      title = 'Pecinta Alam';
    } else if (totalEksplorasi >= 25) {
      title = 'Penyelamat Alam';
    } else {
      title = 'Pemula';
    }
    
    const destinations = [
      'Desa Elf', 'Desa Goblin', 'Lost Temple', 'Labirin Dark', 'Kastil Naga', 'Gua Troll', 'Hutan Terlarang', 'Pantai Berhantu', 'Gunung Berapi', 'Lembah Raksasa', 'Pulau Harta', 'Kuil Kuno', 'Reruntuhan Ajaib', 'Hutan Mistis', 'Kota Hilang', 'Danau Beku', 'Dataran Guntur', 'Gurun Pasir', 'Benteng Batu', 'Lembah Magis'
    ];

    function getRandomDestinations() {
      const shuffled = destinations.sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 3);
    }

    if (command === 'explore') {
      let timing = (new Date() - (user.lastbunga || 0));
      const cooldownTime = 600000; // 10 minutes
      if (timing < cooldownTime) {
          return conn.sendMessage(m.chat.id, `👋 Hai Kak ${tag}\nKamu sudah lelah dan butuh istirahat, beristirahat lah terlebih dahulu.\nTunggu Selama ${clockString(cooldownTime - timing)}.`, {
              reply_to_message_id: m.message_id,
              parse_mode: 'Markdown'
          });
      }

      const randomDestinations = getRandomDestinations();
      user.tempDestinations = randomDestinations;
      await saveDatabase(db);
      
      // Set timeout to clear destinations after 3 minutes
      setTimeout(() => {
          if (user.tempDestinations) {
              delete user.tempDestinations;
              saveDatabase(db);
              conn.sendMessage(m.chat.id, `${tag}, waktu untuk memilih destinasi explore telah habis. Silakan coba lagi.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
              });
          }
      }, 180000); // 3 minutes
      
      return conn.sendMessage(m.chat.id, `◤───「 *STATISTIK* 」──✦
│🧑🏻‍💻 *Player:* ${tag}
│🌟 *Total Explore:* ${ekplorasiFormatted} kali
│🏆 *Title Saat ini:* ${title}
◣──────────❈

✦▣──┄╌╼〘 *EXPLORER* 〙╾╌┄──▣

◤───「 *DESTINASI* 」──✦
├⎆ 1. ${randomDestinations[0]}
├⎆ 2. ${randomDestinations[1]}
├⎆ 3. ${randomDestinations[2]}
├⎆ Contoh: */pilih 1*
◣─────────────✦`, {
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
      });
      
    } else if (command === 'pilih') {
      if (!user.tempDestinations) {
        return conn.sendMessage(m.chat.id, `${tag}, silakan ketik */explore* terlebih dahulu untuk mendapatkan pilihan destinasi.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
      }

      if (args.length === 0) {
        return conn.sendMessage(m.chat.id, `${tag}, silakan pilih destinasi dengan mengetik */pilih <nomor>*.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
      }

      const pilihanIndex = parseInt(args[0]) - 1;
      const randomDestinations = user.tempDestinations;

      if (isNaN(pilihanIndex) || pilihanIndex < 0 || pilihanIndex >= randomDestinations.length) {
        return conn.sendMessage(m.chat.id, `${tag}, pilihan tidak valid. Silakan ketik */pilih 1*, */pilih 2*, atau */pilih 3* untuk memilih destinasi yang diberikan.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
      }

      const pilihan = randomDestinations[pilihanIndex];
      let hasil;
      switch (pilihan.toLowerCase()) {
        case 'desa elf':
          hasil = exploreDesaElf(user);
          break;
        case 'desa goblin':
          hasil = exploreDesaGoblin(user);
          break;
        case 'lost temple':
          hasil = exploreLostTemple(user);
          break;
        case 'labirin dark':
          hasil = exploreLabirinDark(user);
          break;
        case 'kastil naga':
          hasil = exploreKastilNaga(user);
          break;
        case 'gua troll':
          hasil = exploreGuaTroll(user);
          break;
        case 'hutan terlarang':
          hasil = exploreHutanTerlarang(user);
          break;
        case 'pantai berhantu':
          hasil = explorePantaiBerhantu(user);
          break;
        case 'gunung berapi':
          hasil = exploreGunungBerapi(user);
          break;
        case 'lembah raksasa':
          hasil = exploreLembahRaksasa(user);
          break;
        case 'pulau harta':
          hasil = explorePulauHarta(user);
          break;
        case 'kuil kuno':
          hasil = exploreKuilKuno(user);
          break;
        case 'reruntuhan ajaib':
          hasil = exploreReruntuhanAjaib(user);
          break;
        case 'hutan mistis':
          hasil = exploreHutanMistis(user);
          break;
        case 'kota hilang':
          hasil = exploreKotaHilang(user);
          break;
        case 'danau beku':
          hasil = exploreDanauBeku(user);
          break;
        case 'dataran guntur':
          hasil = exploreDataranGuntur(user);
          break;
        case 'gurun pasir':
          hasil = exploreGurunPasir(user);
          break;
        case 'benteng batu':
          hasil = exploreBentengBatu(user);
          break;
        case 'lembah magis':
          hasil = exploreLembahMagis(user);
          break;
        default:
          return conn.sendMessage(m.chat.id, `${tag}, pilihan tidak valid. Silakan ketik */pilih 1*, */pilih 2*, atau */pilih 3* untuk memilih destinasi yang diberikan.`, {
              reply_to_message_id: m.message_id,
              parse_mode: 'Markdown'
          });
      }

      delete user.tempDestinations;
      user.lastbunga = new Date() * 1;
      user.sand += 1;
      await saveDatabase(db);

      conn.sendMessage(m.chat.id, `◤───「 *STATISTIK* 」──✦
│🧑🏻‍💻 *Player:* ${tag}
│🌟 *Total Explore:* ${ekplorasiFormatted} kali
│🏆 *Title Saat ini:* ${title}
◣──────────❈

✦▣──┄╌╼〘 *EXPLORER* 〙╾╌┄──▣

◤───「 *🗺️ HASIL EXPLORER* 」──✦
├⎆ 🌍 *Destinasi:* ${pilihan}
${hasil}
◣─────────────✦
> Cek status akun Anda
> Ketik: */akunxp*`, {
          reply_to_message_id: m.message_id,
          parse_mode: 'Markdown'
      });
    }
  } catch (err) {
    console.error("Error in explore plugin:", err);
    conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah: ${err.message}`, {
      reply_to_message_id: m.message_id
    });
  }
};

// ... (Functions exploreDesaElf, exploreDesaGoblin, etc. tetap sama)
function exploreDesaElf(user) {
    const randomMoney = Math.floor(Math.random() * (500000 - 100 + 1)) + 100;
    const randomExp = Math.floor(Math.random() * (200 - 50 + 1)) + 50;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Selamat! Anda berhasil mendapatkan\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreDesaGoblin(user) {
    const randomMoney = Math.floor(Math.random() * (300000 - 50 + 1)) + 50;
    const randomExp = Math.floor(Math.random() * (150 - 30 + 1)) + 30;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menemukan harta karun!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreLostTemple(user) {
    const randomMoney = Math.floor(Math.random() * (700000 - 150 + 1)) + 150;
    const randomExp = Math.floor(Math.random() * (300 - 70 + 1)) + 70;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Lost Temple!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreLabirinDark(user) {
    const randomMoney = Math.floor(Math.random() * (600000 - 120 + 1)) + 120;
    const randomExp = Math.floor(Math.random() * (250 - 60 + 1)) + 60;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda berhasil keluar dari Labirin Dark!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreKastilNaga(user) {
    const randomMoney = Math.floor(Math.random() * (800000 - 200 + 1)) + 200;
    const randomExp = Math.floor(Math.random() * (400 - 100 + 1)) + 100;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menaklukkan Kastil Naga!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreGuaTroll(user) {
    const randomMoney = Math.floor(Math.random() * (400000 - 80 + 1)) + 80;
    const randomExp = Math.floor(Math.random() * (200 - 50 + 1)) + 50;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda mengeksplorasi Gua Troll!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreHutanTerlarang(user) {
    const randomMoney = Math.floor(Math.random() * (500000 - 100 + 1)) + 100;
    const randomExp = Math.floor(Math.random() * (200 - 50 + 1)) + 50;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Hutan Terlarang!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function explorePantaiBerhantu(user) {
    const randomMoney = Math.floor(Math.random() * (450000 - 90 + 1)) + 90;
    const randomExp = Math.floor(Math.random() * (180 - 45 + 1)) + 45;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda berani menjelajahi Pantai Berhantu!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreGunungBerapi(user) {
    const randomMoney = Math.floor(Math.random() * (700000 - 150 + 1)) + 150;
    const randomExp = Math.floor(Math.random() * (300 - 70 + 1)) + 70;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda selamat dari Gunung Berapi!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreLembahRaksasa(user) {
    const randomMoney = Math.floor(Math.random() * (500000 - 100 + 1)) + 100;
    const randomExp = Math.floor(Math.random() * (200 - 50 + 1)) + 50;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Lembah Raksasa!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function explorePulauHarta(user) {
    const randomMoney = Math.floor(Math.random() * (800000 - 200 + 1)) + 200;
    const randomExp = Math.floor(Math.random() * (400 - 100 + 1)) + 100;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menemukan harta karun di Pulau Harta!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreKuilKuno(user) {
    const randomMoney = Math.floor(Math.random() * (600000 - 120 + 1)) + 120;
    const randomExp = Math.floor(Math.random() * (250 - 60 + 1)) + 60;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Kuil Kuno!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreReruntuhanAjaib(user) {
    const randomMoney = Math.floor(Math.random() * (700000 - 150 + 1)) + 150;
    const randomExp = Math.floor(Math.random() * (300 - 70 + 1)) + 70;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menemukan misteri di Reruntuhan Ajaib!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreHutanMistis(user) {
    const randomMoney = Math.floor(Math.random() * (450000 - 90 + 1)) + 90;
    const randomExp = Math.floor(Math.random() * (180 - 45 + 1)) + 45;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Hutan Mistis!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreKotaHilang(user) {
    const randomMoney = Math.floor(Math.random() * (600000 - 120 + 1)) + 120;
    const randomExp = Math.floor(Math.random() * (250 - 60 + 1)) + 60;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menemukan Kota Hilang!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreDanauBeku(user) {
    const randomMoney = Math.floor(Math.random() * (500000 - 100 + 1)) + 100;
    const randomExp = Math.floor(Math.random() * (200 - 50 + 1)) + 50;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Danau Beku!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreDataranGuntur(user) {
    const randomMoney = Math.floor(Math.random() * (650000 - 130 + 1)) + 130;
    const randomExp = Math.floor(Math.random() * (270 - 60 + 1)) + 60;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Dataran Guntur!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreGurunPasir(user) {
    const randomMoney = Math.floor(Math.random() * (600000 - 120 + 1)) + 120;
    const randomExp = Math.floor(Math.random() * (250 - 60 + 1)) + 60;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Gurun Pasir!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreBentengBatu(user) {
    const randomMoney = Math.floor(Math.random() * (700000 - 150 + 1)) + 150;
    const randomExp = Math.floor(Math.random() * (300 - 70 + 1)) + 70;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menaklukkan Benteng Batu!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function exploreLembahMagis(user) {
    const randomMoney = Math.floor(Math.random() * (800000 - 200 + 1)) + 200;
    const randomExp = Math.floor(Math.random() * (400 - 100 + 1)) + 100;
    const randomDiamond = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    const randomUncommon = Math.floor(Math.random() * (25 - 1 + 1)) + 5;
    user.money += randomMoney;
    user.exp += randomExp;
    user.diamond += randomDiamond;
    user.uncommon += randomUncommon;
    return `├⎆ 🎉 Anda menjelajahi Lembah Magis!\n├⎆ 💰 *Money:* +${randomMoney}\n├⎆ ⭐ *EXP:* +${randomExp}\n├⎆ 💎 *Diamond:* +${randomDiamond}\n├⎆ 📦 *Uncommon:* +${randomUncommon}`;
}

function clockString(ms) {
    let d = isNaN(ms) ? '--' : Math.floor(ms / 86400000);
    let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24;
    let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
    let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
    return `${d} Hari ${h} Jam ${m} Menit ${s} Detik`;
}

handler.help = ['explore'];
handler.tags = ['rpg'];
handler.command = ['explore', 'pilih'];
handler.rpg = true;

export default handler;