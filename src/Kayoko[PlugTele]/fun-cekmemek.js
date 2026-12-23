// Fungsi pembantu untuk memilih item acak dari array
function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Cek apakah user hanya mengetik /cekmek tanpa nama
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Masukan nama dulu, Senpai.\nContoh: /cekmek Sakura`, {
            reply_to_message_id: m.message_id
        });
    }

    const nama = args.join(" ");

    // Daftar pilihan untuk setiap kategori
    const memekStatus = ['Ih item', 'Belang wkwk', 'Muluss', 'Putih Mulus', 'Black Doff', 'Pink wow', 'Item Glossy'];
    const lubangStatus = ['Perawan', 'Ga perawan', 'Udah pernah dimasukin', 'Masih rapet', 'Tembem'];
    const jembutStatus = ['Lebat', 'Ada sedikit', 'Gada jembut', 'Tipis', 'Mulus'];

    // Buat pesan dengan format yang diminta
    const text = `
╭─────「 *Memek ${nama}* 」
│◦ Nama : ${nama}
│◦ Memek : ${pickRandom(memekStatus)}
│◦ Lubang : ${pickRandom(lubangStatus)}
│◦ Jembut : ${pickRandom(jembutStatus)}
╰──────────────
    `.trim();

    // Kirim hasil ke chat
    await conn.sendMessage(m.chat.id, text, {
        reply_to_message_id: m.message_id
    });
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["cekmemek"];
handler.help = ["cekmemek <nama>"];
handler.tags = ["fun"];

export default handler;