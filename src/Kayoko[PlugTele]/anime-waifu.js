import fetch from 'node-fetch';

let handler = async ({ conn, m }) => {
  try {
    const loadingMessage = await conn.sendMessage(m.chat.id, '⏳ Mencari waifu...', {
      reply_to_message_id: m.message_id
    });

    let res = await fetch(`https://api.waifu.pics/sfw/waifu`);
    if (!res.ok) throw new Error(`API error: ${res.statusText}`);
    
    let json = await res.json();
    if (!json.url) throw new Error('URL gambar tidak ditemukan.');
    
    await conn.sendPhoto(m.chat.id, json.url, {
      caption: 'istri kartun',
      reply_to_message_id: m.message_id
    });
    
    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);

  } catch (e) {
    console.error("Error fetching waifu:", e);
    conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat mengambil gambar waifu.`, {
      reply_to_message_id: m.message_id
    });
  }
};

handler.command = ['waifu'];
handler.tags = ['anime'];
handler.help = ['waifu'];
handler.limit = true;

export default handler;