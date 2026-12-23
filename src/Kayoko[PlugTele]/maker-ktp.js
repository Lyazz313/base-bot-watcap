import fetch from 'node-fetch';

let handler = async ({ conn, m, args }) => {
    const chatId = m.chat.id;
    const messageId = m.message_id;

    const replyMessage = m.reply_to_message;
    const text = args.join(' ');
    
    // Periksa apakah ada balasan ke gambar dan argumen sudah lengkap
    if (!replyMessage || !replyMessage.photo || args.length < 9) {
        let exampleText = `❗ Harap balas sebuah foto dan berikan data yang diperlukan dalam format berikut:\n` +
                          `\n` +
                          `Contoh penggunaan:\n` +
                          `\`.ktp ` +
                          `provinsi|kota|nik|nama|ttl|jenis_kelamin|` +
                          `golongan_darah|alamat|rt/rw|kel/desa|kecamatan|` +
                          `agama|status|pekerjaan|kewarganegaraan|masa_berlaku|terbuat\`` +
                          `\n\n` +
                          `Contoh data:\n` +
                          `\`.ktp ` +
                          `JAWA BARAT|BANDUNG|1234567890123456|` +
                          `Ubed|Bandung, 01-01-2000|Laki-laki|O|` +
                          `Jl. Contoh No. 123|001/002|Sukajadi|Sukajadi|` +
                          `Islam|Belum Kawin|Pegawai Swasta|WNI|` +
                          `Seumur Hidup|01-01-2023\``;

        return conn.sendMessage(chatId, exampleText, {
            reply_to_message_id: messageId,
            parse_mode: 'Markdown'
        });
    }

    const loadingMessage = await conn.sendMessage(chatId, '⏳ Sedang membuat e-KTP...', {
        reply_to_message_id: messageId
    });

    try {
        const [provinsi, kota, nik, nama, ttl, jenis_kelamin, golongan_darah, alamat, rtrw, keldesa, kecamatan, agama, status, pekerjaan, kewarganegaraan, masa_berlaku, terbuat] = text.split('|');
        
        // ➡️ Logika yang diperbarui: Dapatkan tautan langsung dari foto yang di-reply
        const fileId = replyMessage.photo[replyMessage.photo.length - 1].file_id;
        const pasPhotoUrl = await conn.getFileLink(fileId);

        const apiUrl = `https://api.siputzx.my.id/api/m/ektp?` +
            `provinsi=${encodeURIComponent(provinsi)}&` +
            `kota=${encodeURIComponent(kota)}&` +
            `nik=${encodeURIComponent(nik)}&` +
            `nama=${encodeURIComponent(nama)}&` +
            `ttl=${encodeURIComponent(ttl)}&` +
            `jenis_kelamin=${encodeURIComponent(jenis_kelamin)}&` +
            `golongan_darah=${encodeURIComponent(golongan_darah)}&` +
            `alamat=${encodeURIComponent(alamat)}&` +
            `rt/rw=${encodeURIComponent(rtrw)}&` +
            `kel/desa=${encodeURIComponent(keldesa)}&` +
            `kecamatan=${encodeURIComponent(kecamatan)}&` +
            `agama=${encodeURIComponent(agama)}&` +
            `status=${encodeURIComponent(status)}&` +
            `pekerjaan=${encodeURIComponent(pekerjaan)}&` +
            `kewarganegaraan=${encodeURIComponent(kewarganegaraan)}&` +
            `masa_berlaku=${encodeURIComponent(masa_berlaku)}&` +
            `terbuat=${encodeURIComponent(terbuat)}&` +
            `pas_photo=${encodeURIComponent(pasPhotoUrl)}`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }

        const buffer = await response.buffer();
        
        await conn.sendPhoto(chatId, buffer, {
            caption: '✔️ E-KTP berhasil dibuat!',
            reply_to_message_id: messageId
        });

        await conn.deleteMessage(chatId, loadingMessage.message_id);

    } catch (error) {
        await conn.deleteMessage(chatId, loadingMessage.message_id);
        conn.sendMessage(chatId, `❌ Terjadi kesalahan: ${error.message}`, {
            reply_to_message_id: messageId
        });
    }
};

handler.command = ['ektp', 'ktp'];
handler.help = ['ektp <data>'];
handler.tags = ['fun'];

export default handler;