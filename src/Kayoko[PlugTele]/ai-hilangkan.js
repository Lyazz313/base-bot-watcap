import fs from 'fs/promises';
import path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fetch from 'node-fetch';
import { fileTypeFromBuffer } from 'file-type';

const handler = async ({ conn, m, args }) => {
    const replyMessage = m.reply_to_message;
    
    // Prompt yang sudah tertanam
    const defaultPrompt = `Hapus orang yang ada dalam gambar, hanya menyisakan latar belakang dengan elemen-elemen yang ada.`;
    
    // Periksa apakah ada balasan ke gambar
    if (!replyMessage || !replyMessage.photo) {
        return conn.sendMessage(m.chat.id, `Silakan balas gambar dengan perintah *${m.text}*`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    await conn.sendMessage(m.chat.id, 'Otw menghilangkan orangnya...', {
        reply_to_message_id: m.message_id
    });

    try {
        const fileId = replyMessage.photo[replyMessage.photo.length - 1].file_id;
        const fileLink = await conn.getFileLink(fileId);
        const imgBuffer = await fetch(fileLink).then(res => res.buffer());
        
        const fileType = await fileTypeFromBuffer(imgBuffer);
        if (!fileType || !/image\/(jpe?g|png)/.test(fileType.mime)) {
            return conn.sendMessage(m.chat.id, `Format *${fileType ? fileType.mime : 'tidak dikenali'}* tidak didukung! Hanya jpeg/jpg/png.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        const base64Image = imgBuffer.toString('base64');

        const genAI = new GoogleGenerativeAI("AIzaSyB8T-3WnKqDbK3GSYYUtTiyDfIV-vBxoPw");
        const model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash-exp-image-generation",
            generationConfig: {
                responseModalities: ["Text", "Image"]
            }
        });

        const contents = [
            { text: defaultPrompt },
            {
                inlineData: {
                    mimeType: fileType.mime,
                    data: base64Image
                }
            }
        ];

        const response = await model.generateContent(contents);

        const parts = response?.response?.candidates?.[0]?.content?.parts;
        if (!parts) return conn.sendMessage(m.chat.id, 'Respons dari model tidak valid.', { reply_to_message_id: m.message_id });

        let resultImage, resultText = '';
        for (const part of parts) {
            if (part.text) resultText += part.text;
            if (part.inlineData?.data) resultImage = Buffer.from(part.inlineData.data, 'base64');
        }

        if (resultImage) {
            await conn.sendPhoto(m.chat.id, resultImage, {
                caption: '*✅ Orang berhasil dihilangkan! Latar belakang tetap ada.*',
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        } else {
            conn.sendMessage(m.chat.id, '❌ Gagal memproses gambar.', { reply_to_message_id: m.message_id });
        }

    } catch (err) {
        console.error(err);
        conn.sendMessage(m.chat.id, `Terjadi error:\n${err.message}`, { reply_to_message_id: m.message_id });
    }
};

handler.command = ['hilangkan'];
handler.tags = ['ai', 'tools'];
handler.help = ['hilangkan (balas gambar)'];

export default handler;