// Fungsi pembantu untuk memilih angka acak antara min dan max (inklusif)
function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Handler utama yang akan dipanggil oleh inti bot
const handler = async ({ conn, m, args }) => {
    // Cek apakah user memasukkan argumen
    if (!args.length) {
        return conn.sendMessage(m.chat.id, `Harap masukkan angka tebakanmu, Senpai.\nContoh: /tebakangka 50`, {
            reply_to_message_id: m.message_id
        });
    }

    const userGuess = parseInt(args[0]);

    // Cek apakah input adalah angka yang valid antara 1 dan 100
    if (isNaN(userGuess) || userGuess < 1 || userGuess > 100) {
        return conn.sendMessage(m.chat.id, `Harap masukkan angka antara 1 dan 100 saja, Senpai.`, {
            reply_to_message_id: m.message_id
        });
    }

    // Nomor acak yang benar
    const number = getRandomInt(1, 100);

    let result;
    if (userGuess === number) {
        // Jika tebakan benar
        const bonusExp = getRandomInt(1, 100);
        const bonusMoney = getRandomInt(1, 1000);
        
        // Asumsikan database Anda bernama global.db.data.users
        const user = global.db.data.users[m.from.id];
        if (user) {
            user.exp = (user.exp || 0) + bonusExp;
            user.money = (user.money || 0) + bonusMoney;
        }

        result = `*🎉 Selamat Anda menang! 🎉*\n+${bonusExp} XP\n+Rp${bonusMoney}\n\nAngka yang benar adalah: ${number}`;
    } else {
        // Jika tebakan salah
        result = `Maaf Anda kalah 😞\nAngka yang benar adalah *${number}*`;
    }

    // Kirim hasil ke chat
    await conn.sendMessage(m.chat.id, result, {
        reply_to_message_id: m.message_id
    });
};

// Metadata yang dibutuhkan oleh inti bot Anda
handler.help = ['tebakangka <angka>'];
handler.tags = ['game'];
handler.command = ["tebakangka"];

export default handler;