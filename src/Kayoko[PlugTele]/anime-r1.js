import axios from 'axios';

const animeActions = {
  'animekiss': 'kiss',
  'animeawoo': 'awoo',
  'animemegumin': 'megumin',
  'animeshinobu': 'shinobu',
  'animehandhold': 'handhold',
  'animehighfive': 'highfive',
  'animecringe': 'cringe',
  'animedance': 'dance',
  'animehappy': 'happy',
  'animeglomp': 'glomp',
  'animesmug': 'smug',
  'animeblush': 'blush',
  'animewave': 'wave',
  'animesmile': 'smile',
  'animepoke': 'poke',
  'animewink': 'wink',
  'animebonk': 'bonk',
  'animebully': 'bully',
};

const handler = async ({ conn, m, command }) => {
  const endpoint = animeActions[command.toLowerCase()];
  if (!endpoint) return;

  const loadingMessage = await conn.sendMessage(m.chat.id, '⏳ Sedang mengambil gambar...', {
    reply_to_message_id: m.message_id
  });

  try {
    const response = await axios.get(`https://waifu.pics/api/sfw/${endpoint}`);
    const imageUrl = response.data.url;
    
    await conn.sendPhoto(m.chat.id, imageUrl, {
      caption: '✅ Sukses!',
      reply_to_message_id: m.message_id
    });
    
    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
  } catch (err) {
    console.error(`Error on command /${command}:`, err);
    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
    await conn.sendMessage(m.chat.id, '❌ Gagal mengambil gambar.', {
      reply_to_message_id: m.message_id
    });
  }
};

handler.command = Object.keys(animeActions);
handler.tags = ['anime'];
handler.help = Object.keys(animeActions);
handler.premium = false;

export default handler;