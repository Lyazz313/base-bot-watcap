import axios from 'axios';
import CryptoJS from 'crypto-js';

const mp3dl = {
  generateToken: () => {
    const payload = JSON.stringify({ timestamp: Date.now() });
    const key = 'dyhQjAtqAyTIf3PdsKcJ6nMX1suz8ksZ';
    return CryptoJS.AES.encrypt(payload, key).toString();
  },
  download: async (youtubeUrl) => {
    const res = await fetch('https://ds1.ezsrv.net/api/convert', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        url: youtubeUrl,
        quality: 128,
        trim: false,
        startT: 0,
        endT: 0,
        token: mp3dl.generateToken(),
      }),
    });
    const json = await res.json();
    if (!json?.url) throw new Error('Gagal mendapatkan link download.');
    return json;
  }
};

let handler = async ({ conn, m, usedPrefix, command, text, args }) => {
  const fullText = m.text || '';
  const commandRegex = new RegExp(`^${usedPrefix || '/'}${command}( |$)`, 'i');
  const query = fullText.replace(commandRegex, '').trim();

  if (!query) {
    const exampleCommand = usedPrefix && command ? `${usedPrefix}${command}` : `/ytmp3`;
    return conn.sendMessage(
      m.chat.id,
      `🎵 Hai Kak! Kirimkan URL YouTube yang mau diubah jadi MP3!\n\nContoh: *${exampleCommand}* https://www.youtube.com/watch?v=dQw4w9WgXcQ`,
      { reply_to_message_id: m.message_id, parse_mode: 'Markdown' }
    );
  }

  const loadingMessage = await conn.sendMessage(m.chat.id, '🎶 Sedang memproses...', {
    reply_to_message_id: m.message_id
  });

  try {
    const result = await mp3dl.download(query);
    
    const caption = `🎧 *YOUTUBE MP3*\n\n📌 Judul: ${result.title}`;

    const videoId = (query.match(/(?:v=|\/)([0-9A-Za-z_-]{11})/) || [])[1] || '';
    const thumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    
    let imageBuffer;
    try {
        imageBuffer = await axios.get(thumb, { responseType: 'arraybuffer' }).then(res => res.data);
    } catch (e) {
        console.error("Gagal mendapatkan thumbnail:", e);
        imageBuffer = null;
    }

    if (imageBuffer) {
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        await conn.sendPhoto(m.chat.id, Buffer.from(imageBuffer), {
            caption: caption,
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    } else {
        await conn.editMessageText(caption, {
            chat_id: m.chat.id,
            message_id: loadingMessage.message_id,
            parse_mode: 'Markdown'
        });
    }

    const audioLoadingMessage = await conn.sendMessage(m.chat.id, '⏳ Mengunduh audio...', {
        reply_to_message_id: m.message_id
    });

    const audioBuffer = await axios.get(result.url, { responseType: 'arraybuffer' }).then(res => res.data);
    if (!audioBuffer || audioBuffer.length === 0) {
        throw new Error("Buffer audio kosong.");
    }
    const audioSize = Buffer.byteLength(audioBuffer) / (1024 * 1024);

    await conn.deleteMessage(m.chat.id, audioLoadingMessage.message_id);

    if (audioSize > 50) {
      await conn.sendDocument(m.chat.id, audioBuffer, {
        filename: `${result.title}.mp3`,
        reply_to_message_id: m.message_id,
        caption: caption,
        parse_mode: 'Markdown'
      });
    } else {
      await conn.sendAudio(m.chat.id, audioBuffer, {
        filename: `${result.title}.mp3`,
        reply_to_message_id: m.message_id,
        caption: caption,
        parse_mode: 'Markdown'
      });
    }

    await conn.sendMessage(m.chat.id, '✅', {
      reply_to_message_id: m.message_id
    });

  } catch (e) {
    console.error(e);
    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
    await conn.sendMessage(m.chat.id, '❌', {
      reply_to_message_id: m.message_id
    });
    await conn.sendMessage(m.chat.id, `❌ Gagal mengambil audio YouTube.\n\nLog: ${e.message || e}`, { reply_to_message_id: m.message_id });
  }
};

handler.help = ['ytmp3 <url>'];
handler.tags = ['downloader'];
handler.command = ['ytmp3'];

export default handler;