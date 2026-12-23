import fs from 'fs/promises';
import path from 'path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import sharp from 'sharp';

// Fungsi untuk membuat stiker brat
async function BratGenerator(teks, bgColor, textColor) {
  // ... (salin kode BratGenerator yang sudah kita buat sebelumnya) ...
  const width = 512, height = 512, margin = 20;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);
  let fontSize = 80;
  ctx.font = `${fontSize}px 'Arial Narrow', sans-serif`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'top';
  let x = margin;
  let y = margin;
  const lineHeight = fontSize * 1.4;
  const chars = Array.from(teks.trim());
  for (let char of chars) {
    const code = Array.from(char).map(c => c.codePointAt(0).toString(16)).join('-');
    const emojiPath = path.join(process.cwd(), 'emoji', `${code}.png`);
    try {
      await fs.access(emojiPath);
      const img = await loadImage(emojiPath);
      const size = fontSize + 20;
      if (x + size > width - margin) {
        x = margin;
        y += lineHeight;
      }
      ctx.drawImage(img, x, y, size, size);
      x += size;
    } catch (e) {
      const charWidth = ctx.measureText(char).width;
      if (x + charWidth > width - margin) {
        x = margin;
        y += lineHeight;
      }
      ctx.fillText(char, x, y);
      x += charWidth;
    }
  }
  const buffer = canvas.toBuffer('image/png');
  return await sharp(buffer).webp({ quality: 90 }).toBuffer();
}

const colorsConfig = {
  brat1: { bg: '#FF0000', text: '#FFFFFF', name: 'Merah Putih' },
  // ... (salin semua 40 konfigurasi warna di sini) ...
};

const handler = async ({ conn, m, text, usedPrefix, command }) => {
  const colorConfig = colorsConfig['brat1']; // Hanya gunakan brat1
  if (!text) {
    return conn.sendMessage(m.chat.id, `🌸 Kamu pilih warna *${colorConfig.name}*.\nSekarang kirim teks untuk stikernya ya!\n\nContoh: *${usedPrefix}${command} Hai 🥰*`, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    });
  }

  try {
    await conn.sendMessage(m.chat.id, '⏳ Sedang membuat stiker Bratmu... ✨', {
      reply_to_message_id: m.message_id
    });
    const webpBuffer = await BratGenerator(text, colorConfig.bg, colorConfig.text);
    await conn.sendSticker(m.chat.id, webpBuffer, {
      reply_to_message_id: m.message_id
    });
  } catch (e) {
    console.error(e);
    await conn.sendMessage(m.chat.id, `❌ Terjadi kesalahan saat membuat stiker Brat.\n\n*Detail:* ${e.message}`, {
      reply_to_message_id: m.message_id,
      parse_mode: 'Markdown'
    });
  }
};

handler.command = ['brat1']; // Hanya satu perintah di sini
handler.tags = ['sticker'];
handler.help = ['brat1 <teks>'];
handler.register = true;
handler.limit = true;

export default handler;