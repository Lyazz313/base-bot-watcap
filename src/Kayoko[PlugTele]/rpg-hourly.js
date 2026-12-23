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

function msToTime(duration) {
    let seconds = Math.floor((duration / 1000) % 60);
    let minutes = Math.floor((duration / (1000 * 60)) % 60);
    return `${minutes} menit ${seconds} detik`;
}

const rewards = {
  exp: 19,
  money: 99,
};
const cooldownMs = 3600000; // 1 jam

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
    
    if (typeof user.lasthourly === 'undefined') user.lasthourly = 0;
    if (typeof user.exp === 'undefined') user.exp = 0;
    if (typeof user.money === 'undefined') user.money = 0;
    
    const now = new Date().getTime();
    const last = user.lasthourly || 0;

    if (now - last > cooldownMs) {
      let text = `*––––––『 HOURLY CLAIM 』––––––* \n\n`;
      const moneyReward = rewards.money;
      const expReward = rewards.exp;
      
      user.money += moneyReward;
      user.exp += expReward;
      
      text += `💰 +${moneyReward} money\n`;
      text += `✨ +${expReward} exp\n`;
      
      user.lasthourly = now;
      await saveDatabase(db);
      
      conn.sendMessage(m.chat.id, text, {
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
      });
    } else {
      const remainingTime = cooldownMs - (now - last);
      return conn.sendMessage(m.chat.id, `Kamu sudah mengambil hadiah hourly.\nTunggu selama *${msToTime(remainingTime)}* lagi.`, {
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
      });
    }
  } catch (e) {
    console.error("Error in hourclaim plugin:", e);
    conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat memproses perintah. Silakan coba lagi.`, {
      reply_to_message_id: m.message_id
    });
  }
};

handler.help = ['hourclaim'];
handler.tags = ['rpg'];
handler.command = ['hourclaim', 'hourly'];
handler.rpg = true;

export default handler;