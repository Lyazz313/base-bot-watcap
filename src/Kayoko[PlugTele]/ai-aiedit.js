import fs from 'fs/promises';
import path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fetch from 'node-fetch';
import { fileTypeFromBuffer } from 'file-type';

const handler = async ({ conn, m, args }) => {
    const replyMessage = m.reply_to_message;
    const text = args.join(' ');
    
    // Periksa apakah ada balasan ke gambar
    if (!replyMessage || !replyMessage.photo) {
        return conn.sendMessage(m.chat.id, `Silakan balas gambar dengan prompt!\n\nContoh:\n*/aiedit* buatkan foto itu lebih estetik.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }

    if (!text) {
        return conn.sendMessage(m.chat.id, `Masukkan prompt custom!\n\nContoh:\n*/aiedit* buatkan foto itu lebih estetik.`, {
            reply_to_message_id: m.message_id,
            parse_mode: 'Markdown'
        });
    }
    
    await conn.sendMessage(m.chat.id, 'Otw diedit sesuai permintaan...', {
        reply_to_message_id: m.message_id
    });

    try {
        // Ambil file_id dari foto terbesar
        const fileId = replyMessage.photo[replyMessage.photo.length - 1].file_id;
        
        // Dapatkan URL file dari Telegram
        const fileLink = await conn.getFileLink(fileId);
        
        // Unduh gambar ke buffer
        const imgBuffer = await fetch(fileLink).then(res => res.buffer());
        
        // Cek tipe file dari buffer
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
            { text: text },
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
                caption: '*✅ Edit selesai sesuai permintaan!*',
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

handler.command = ['aiedit', 'editai'];
handler.tags = ['ai', 'tools'];
handler.help = ['aiedit <prompt> (balas gambar)'];
handler.limit = true;
handler.premium = false;

export default handler;