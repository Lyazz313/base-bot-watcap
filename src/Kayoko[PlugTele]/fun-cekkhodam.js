// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Daftar khodam yang akan dipilih secara acak
    const khodams = [
        "Khodam Harimau Bangkit",
        "Khodam Macan Terbang",
        "Khodam Singa Perkasa",
        "Khodam Naga Tersembunyi",
        "Khodam Garuda Perkasa",
        "Khodam Phoenix Bersinar",
        "Khodam Unicorn Gemilang",
        "Khodam Griffin Terbang",
        "Khodam Pegasus Terbang",
        "Khodam Sphinx Tertawa",
        "Khodam Centaur Cerdik",
        "Khodam Feniks Agung",
        "Khodam Cerberus Setia",
        "Khodam Hydra Kekal",
        "Khodam Dragon Naga",
        "Khodam Basilisk Beracun",
        "Khodam Minotaur Kuat",
        "Khodam Yeti Es",
        "Khodam Bigfoot Misterius",
        "Khodam Kraken Lautan",
        "Khodam Chupacabra Tersembunyi",
        "Khodam Wendigo Kedinginan",
        "Khodam Kitsune Ceria",
        "Khodam Tanuki Pintar",
        "Khodam Kappa Berair",
        "Khodam Tengu Angin",
        "Khodam Oni Berkepala Tiga",
        "Khodam Raiju Petir",
        "Khodam Kamaitachi Taji",
        "Khodam Bakeneko Licik",
        "Khodam Nue Transformasi",
        "Khodam Komainu Setia",
        "Khodam Kirin Berkilau",
        "Khodam Tsuchigumo Laba-laba",
        "Khodam Jorogumo Cantik",
        "Khodam Tanuki Gemuk",
        "Khodam Okami Suci",
        "Khodam Inugami Setia",
        "Khodam Tanuki Mencuri",
        "Khodam Noppera-bo Wajah Kosong",
        "Khodam Abumi-guchi Pengerat",
        "Khodam Aka Manto Merah",
        "Khodam Ashiarai Yashiki Kaki Raksasa",
        "Khodam Bake-kujira Paus Hantu",
        "Khodam Buruburu Gemetar",
        "Khodam Dorotabo Tani Menyusup",
        "Khodam Funayurei Hantu Laut",
        "Khodam Gasha-dokuro Tengkorak Raksasa",
        "Khodam Hanako-san Toilet",
        "Khodam Hitodama Api Terbang",
        "Khodam Ikiryo Semangat Terpisah",
        "Khodam Jinmenju Pohon Wajah",
        "Khodam Jubokko Pohon Darah",
        "Khodam Kamikiri Seringai",
        "Khodam Kawa-no-kami Dewa Sungai",
        "Khodam Kuchisake-onna Wanita Bermulut Potong",
        "Khodam Mokumokuren Mata Banyak",
        "Khodam Mujina Pemalu",
        "Khodam Namahage Setan Pengusir",
        "Khodam Nurarihyon Kepala Hijau",
        "Khodam Noppera-bo Wajah Kosong",
        "Khodam Nue Transformasi",
        "Khodam Nuppeppo Lempung Gemuk",
        "Khodam Nurarihyon Kepala Hijau",
        "Khodam Oboroguruma Kereta Hantu",
        "Khodam Odoro-odoro Odoro-odoro",
        "Khodam Ohaguro-bettari Pahatan Gigi Hitam",
        "Khodam Okiku Ningyou Boneka",
        "Khodam Oshiroi Baba Nyonya Berpakaian Putih",
        "Khodam Rokuro-kubi Kepala Terpisah",
        "Khodam Satori Pemikiran",
        "Khodam Shichinin Misaki Pengganggu",
        "Khodam Shikigami Hantu Tertawa",
        "Khodam Tanuki Menjadi Diri Sendiri",
        "Khodam Tengu Berburu",
        "Khodam Tsuchigumo Laba-laba",
        "Khodam Umibozu Perompak Lautan",
        "Khodam Wanyuudou Roda Hantu",
        "Khodam Yama-uba Raksasa Gunung",
        "Khodam Yurei Hantu Sedih",
        "Khodam Zashiki-warashi Setan Kecil",
        "Khodam Yama-uba Raksasa Gunung",
        "Khodam Nurarihyon Kepala Hijau",
        "Khodam Noppera-bo Wajah Kosong",
        "Khodam Nue Transformasi",
        "Khodam Nuppeppo Lempung Gemuk",
        "Khodam Nurarihyon Kepala Hijau",
        "Khodam Oboroguruma Kereta Hantu",
        "Khodam Odoro-odoro Odoro-odoro",
        "Khodam Ohaguro-bettari Pahatan Gigi Hitam",
        "Khodam Okiku Ningyou Boneka",
        "Khodam Oshiroi Baba Nyonya Berpakaian Putih",
        "Khodam Rokuro-kubi Kepala Terpisah",
        "Khodam Satori Pemikiran",
        "Khodam Shichinin Misaki Pengganggu",
        "Khodam Shikigami Hantu Tertawa",
        "Khodam Tanuki Menjadi Diri Sendiri",
        "Khodam Tengu Berburu",
        "Khodam Tsuchigumo Laba-laba",
        "Khodam Umibozu Perompak Lautan",
        "Khodam Wanyuudou Roda Hantu",
        "Khodam Yama-uba Raksasa Gunung",
        "Khodam Yurei Hantu Sedih",
        "Khodam Zashiki-warashi Setan Kecil"
    ];

    // Cek apakah user hanya mengetik /cekkhodam tanpa nama
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Untuk mengecek khodam, masukan nama kamu, Senpai.\nContoh: /cekkhodam Naruto`, {
            reply_to_message_id: m.message_id
        });
    }

    const nama = args.join(" ");

    // Ambil khodam acak dari daftar khodams
    const randomKhodam = khodams[Math.floor(Math.random() * khodams.length)];

    // Kirim hasil khodam ke chat
    await conn.sendMessage(m.chat.id, `**🎴 Cek Khodam**\n\nNama: *${nama}*\nKhodam: *${randomKhodam}*\n\nSelamat, khodam kamu sudah terdeteksi, Senpai!`, {
        reply_to_message_id: m.message_id
    });
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.command = ["cekkhodam"];
handler.help = ["cekkhodam <nama>"];
handler.tags = ["fun"];

export default handler;