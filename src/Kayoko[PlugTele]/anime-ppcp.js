import fetch from "node-fetch";

let handler = async ({ conn, m }) => {
  try {
    const loadingMessage = await conn.sendMessage(m.chat.id, '⏳ Mengambil pasangan foto...', {
      reply_to_message_id: m.message_id
    });
    
    let data = await (await fetch('https://raw.githubusercontent.com/ShirokamiRyzen/WAbot-DB/main/fitur_db/ppcp.json')).json();
    let cita = data[Math.floor(Math.random() * data.length)];
    
    let cowi = await(await fetch(cita.cowo)).buffer();
    await conn.sendPhoto(m.chat.id, cowi, {
        caption: '*cowok ♂️*',
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
    });
    
    let ciwi = await(await fetch(cita.cewe)).buffer();
    await conn.sendPhoto(m.chat.id, ciwi, {
        caption: '*cewek ♀️*',
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
    });
    
    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);

  } catch (e) {
    console.error("Error fetching ppcp:", e);
    conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat mengambil pasangan foto.`, {
        reply_to_message_id: m.message_id
    });
  }
};

handler.help = ['ppcp'];
handler.tags = ['anime'];
handler.command = ['ppcp'];
handler.limit = true;

export default handler;