import axios from 'axios';

// Fungsi untuk mencari gambar menggunakan Google Custom Search API
const googleImageSearch = async (query) => {
    // Asumsi global.GoogleApi dan global.GoogleCx tersedia
    const apiKey = global.GoogleApi;  
    const cx = global.GoogleCx;       

    if (!apiKey || !cx) {
        throw 'API key atau CSE ID tidak ditemukan di global variables!';
    }

    const url = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query)}&cx=${cx}&key=${apiKey}&searchType=image&num=1`;

    try {
        const response = await axios.get(url);
        const items = response.data.items;

        if (!items || items.length === 0) {
            throw 'Tidak ada gambar yang ditemukan!';
        }

        return items[0].link;  // Mengembalikan URL gambar pertama
    } catch (error) {
        console.error("Error saat memanggil Google API:", error);
        throw 'Gagal mencari gambar!';
    }
};

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Cek apakah user memasukkan query
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Masukkan teks untuk mencari gambar, Senpai.\nContoh: /image kucing lucu`, {
            reply_to_message_id: m.message_id
        });
    }

    // Menggabungkan semua argumen menjadi satu string query
    const query = args.join(' ');
    
    // Mengirim pesan loading
    const loadingMessage = await conn.sendMessage(m.chat.id, `Mencari gambar untuk: *${query}*...`, {
        reply_to_message_id: m.message_id
    });

    try {
        const imageUrl = await googleImageSearch(query);

        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);

        // Kirim gambar pertama sebagai foto dengan URL langsung
        await conn.sendPhoto(m.chat.id, imageUrl, { 
            caption: `Ini gambar yang kamu cari, Senpai!`, 
            reply_to_message_id: m.message_id 
        });

    } catch (error) {
        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
        conn.sendMessage(m.chat.id, `Error: ${error}`, {
            reply_to_message_id: m.message_id
        });
    }
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.help = ['image <query>'];
handler.tags = ['search'];
handler.command = ["image", "gimage", "gimg"];

export default handler;