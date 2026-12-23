// Fungsi pembantu untuk memilih item acak dari array
function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

const handler = async ({ conn, m, args, command }) => {
    // Cek apakah ada nama yang diberikan
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Untuk menggunakan perintah ini, masukan nama kamu, Senpai.\nContoh: /${command} Naruto`, {
            reply_to_message_id: m.message_id
        });
    }

    const nama = args.join(" ");

    if (command === 'ceksifat') {
        // Logika untuk perintah /ceksifat
        const a = Math.floor(Math.random() * 100) + 1;
        const b = Math.floor(Math.random() * 100) + 1;
        const e = Math.floor(Math.random() * 100) + 1;
        const f = Math.floor(Math.random() * 100) + 1;
        const g = Math.floor(Math.random() * 100) + 1;
        const h = Math.floor(Math.random() * 100) + 1;
        
        const c = pickRandom(['Baik Hati', 'Sombong', 'Pelit', 'Dermawan', 'Rendah Hati', 'Rendah Diri', 'Pemalu', 'Penakut', 'Pengusil', 'Cengeng']);
        const d = pickRandom(['Rajin', 'Malas', 'Membantu', 'Ngegosip', 'Jail', 'Gak jelas', 'Shoping', 'Chattan sama Doi', 'Chattan di WA karna Jomblo', 'Sedih', 'Kesepian', 'Bahagia']);

        const text = `
            ┏─⊰ *SIFAT ${nama}* ´ˎ-
            │ᗜ  Nama : *${nama}*
            │ᗜ  Ahlak Baik : *${a}%*
            │ᗜ  Ahlak Buruk : *${b}%*
            │ᗜ  Orang yang : *${c}*
            │ᗜ  Selalu : *${d}*
            │ᗜ  Kecerdasan : *${e}%*
            │ᗜ  Kenakalan : *${f}%*
            │ᗜ  Keberanian : *${g}%*
            │ᗜ  Ketakutan : *${h}%*
            ┗ˎˊ
        `.trim();

        await conn.sendMessage(m.chat.id, text, {
            reply_to_message_id: m.message_id
        });

    } else if (command === 'masadepannya') {
        // Logika untuk perintah /masadepannya
        const a = Math.floor(Math.random() * 5) + 1;
        const b = Math.floor(Math.random() * 5) + 1;
        const c = pickRandom(['setia', 'sangat setia', 'tidak setia']);
        const d = pickRandom(['dua', 'tiga', 'lima', 'empat']);
        const e = Math.floor(Math.random() * 5) + 1;
        const f = Math.floor(Math.random() * 5) + 1;
        const g = Math.floor(Math.random() * 5) + 1;

        const msdpn = [
            `Anda akan menjadi orang yang kaya, keluarga yang harmonis, memiliki ${b} anak, memiliki ${d}, memiliki kendaraan, memiliki rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang harmonis, memiliki ${c}, memiliki ${a} anak, memiliki kendaraan, memiliki rumah`,
            `Anda akan menjadi orang yang miskin, keluarga yang sederhana, memiliki ${a} anak, tidak memiliki kendaraan, rumah ngontrak`,
            `Anda akan menjadi orang yang sederhana, keluarga yang dicerai, memiliki ${e} anak, memiliki ${b} kendaraan, memiliki ${b} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang sederhana, memiliki ${b} anak, memiliki ${b} kendaraan, memiliki ${a} rumah`,
            `Anda akan menjadi orang yang miskin, keluarga yang dicerai memiliki ${b} anak, memiliki ${a} kendaraan, memiliki ${a} rumah`,
            `Anda akan menjadi orang yang kaya, keluarga yang sederhana, memiliki ${a} anak, memiliki ${a} kendaraan, memiliki ${b} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang harmonis, memiliki ${a} anak, memiliki ${c} kendaraan, memiliki ${a} rumah`,
            `Anda akan menjadi orang yang miskin, tidak memiliki keluarga (jomblo), tidak memiliki anak, tidak memiliki kendaraan, tidak memiliki rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang sederhana, memiliki ${d} anak, memiliki ${a} kendaraan, memiliki ${b} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang kacau, tidak memiliki anak (Gugur), memiliki ${b} kendaraan, memiliki ${a} rumah`,
            `Anda akan menjadi orang yang sangat kaya, keluarga yang sangat harmonis, memiliki ${e} anak, memiliki ${f} kendaraan, memiliki ${g} rumah`,
            `Anda akan menjadi orang yang sangat miskin, keluarga yang sederhana, memiliki ${g} anak, tidak memiliki kendaraan, rumah ngontrak`,
            `Anda akan menjadi orang yang kaya, keluarga yang pelit, memiliki ${b} anak, memiliki ${b} kendaraan, memiliki ${b} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang pelit, memiliki ${a} anak, memiliki ${a} kendaraan, memiliki ${a} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang dicerai, memiliki ${b} anak, memiliki ${a} kendaraan, rumah ngontrak`,
            `Anda akan menjadi orang yang sangat sederhana, keluarga yang sakinah, memiliki ${a} anak, memiliki ${a} kendaraan, memiliki ${a} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang sangat sederhana, memiliki ${a}${a} anak, memiliki ${a} kendaraan, memiliki ${a} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang sangat sederhana, memiliki ${b} anak kembar, memiliki ${c} kendaraan, memiliki ${b} rumah`,
            `Anda akan menjadi orang yang sederhana, keluarga yang sederhana, memiliki ${b} anak kembar dan ${a} anak lagi, memiliki ${a} kendaraan, memiliki ${a} rumah`,
        ];

        const randomMasaDepan = pickRandom(msdpn);
        const text = `
╭─────「 *Masa Depan ${nama}* 」
│◦ Nama : ${nama}
│◦ Prediksi : ${randomMasaDepan}
╰──────────────
        `.trim();

        await conn.sendMessage(m.chat.id, text, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.command = ["ceksifat", "masadepannya"];
handler.help = ["ceksifat <nama>", "masadepannya <nama>"];
handler.tags = ["fun"];

export default handler;