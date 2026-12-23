// Fungsi pembantu untuk memilih item acak dari array
function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Cek apakah user hanya mengetik /ceksempak tanpa nama
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Masukan nama dulu, Senpai.\nContoh: /ceksempak Naruto`, {
            reply_to_message_id: m.message_id
        });
    }

    const nama = args.join(" ");

    // Daftar pilihan untuk setiap kategori
    const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '4XL', '5XL', '6XL', '7XL', '8XL', '9XL', '10XL', '11XL', '12XL', '13XL', '14XL', '15XL', '16XL'];
    const colors = ['Merah', 'Biru', 'Hijau', 'Kuning', 'Hitam', 'Putih', 'Oranye', 'Ungu', 'Coklat', 'Abu-abu', 'Merah Muda', 'Biru Muda', 'Hijau Muda', 'Krem', 'Biru Tua', 'Hijau Tua', 'Biru Langit', 'Toska', 'Salmon', 'Emas', 'Perak', 'Magenta', 'Cyan', 'Olive', 'Navy'];
    const shapes = ['Boxer', 'Brief', 'Trunk', 'Thong', 'Jockstrap', 'Bikini', 'Hipster', 'Boyshort', 'Tanga', 'G-string', 'T-brief', 'Mini Boxer', 'Shorty', 'Midi', 'Maxi', 'Slip', 'High-leg', 'Cheeky', 'Brazilian', 'Cutaway', 'Sport Brief'];

    // Buat pesan dengan format yang menarik
    const text = `
╭─────「 *Sempak ${nama}* 」
│◦ Nama : ${nama}
│◦ Ukuran : ${pickRandom(sizes)}
│◦ Warna : ${pickRandom(colors)}
│◦ Bentuk : ${pickRandom(shapes)}
╰──────────────
    `.trim();

    // Kirim hasil ke chat
    await conn.sendMessage(m.chat.id, text, {
        reply_to_message_id: m.message_id
    });
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["ceksempak"];
handler.help = ["ceksempak <nama>"];
handler.tags = ["fun"];

export default handler;