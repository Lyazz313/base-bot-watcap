// Fungsi pembantu untuk memilih item acak dari array
function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Cek apakah user hanya mengetik /cekkontol tanpa nama
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Masukan nama dulu, Senpai.\nContoh: /cekkontol Naruto`, {
            reply_to_message_id: m.message_id
        });
    }

    const nama = args.join(" ");

    // Daftar pilihan untuk setiap kategori
    const kontolStatus = ['Bersih', 'Kotor', 'Mulus', 'Berbintik', 'Mancung', 'Bengkok', 'Cacat', 'Putus'];
    const ukuran = ['Besar', 'Besar Dan Berotot', '11/12 Sama Punya Kucing', 'Ber urat', 'Sebesar Titan', 'Sebutir pasir', 'Tipis kaya tisu', 'Kurus kaya ranting pohon'];
    const jembut = ['Lebat', 'Ada sedikit', 'Gada jembut', 'Tipis', 'Muluss', 'Hutan mangrove', 'Hutan amazon'];
    const warna = ['Black Doff', 'Black Glossy', 'Super Super Black', 'Pink Glossy', 'Pink Terang', 'Coklat', 'Sangat Amat hitam'];

    // Buat pesan dengan format yang diminta
    const text = `
╭─────「 *Kontol ${nama}* 」
│◦ Nama : ${nama}
│◦ Kontol : ${pickRandom(kontolStatus)}
│◦ Ukuran : ${pickRandom(ukuran)}
│◦ Jembut : ${pickRandom(jembut)}
│◦ Warna : ${pickRandom(warna)}
╰──────────────
    `.trim();

    // Kirim hasil ke chat
    await conn.sendMessage(m.chat.id, text, {
        reply_to_message_id: m.message_id
    });
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["cekkontol"];
handler.help = ["cekkontol <nama>"];
handler.tags = ["fun"];

export default handler;