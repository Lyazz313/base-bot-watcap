import fs from 'fs/promises';
import path from 'path';

const DATABASE_PATH = path.join(process.cwd(), 'database', 'rpgtele.json');
const cooldown = 600000;

async function loadDatabase() {
    try {
        const data = await fs.readFile(DATABASE_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        if (e.code === 'ENOENT') {
            await fs.writeFile(DATABASE_PATH, JSON.stringify({}), 'utf-8');
            return {};
        }
        throw e;
    }
}

async function saveDatabase(db) {
    await fs.writeFile(DATABASE_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function formatCooldown(remainingTime) {
    let minutes = Math.floor(remainingTime / (60 * 1000));
    let seconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
    return `${minutes} menit ${seconds} detik`;
}

const handler = async ({ conn, m }) => {
    try {
        const userId = m.from.id.toString();
        const db = await loadDatabase();

        // Pastikan pengguna terdaftar
        if (!db[userId] || !db[userId].registered) {
            return conn.sendMessage(m.chat.id, `❌ Kamu belum terdaftar di sistem RPG.\nSilakan daftar dengan perintah */daftar nama.umur*.`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        let user = db[userId];
        
        // Ambil perintah dan argumen dengan aman
        const fullText = m.text?.split(' ');
        const command = (fullText?.[0] || '').substring(1).toLowerCase(); // Ambil perintah dari teks pesan
        const args = fullText?.slice(1) || [];
        const type = (args[0] || '').toLowerCase();
        const userTag = m.from.first_name || 'Pengguna';

        const initialProps = {
            lastyoutuber: 0, subscribers: 0, viewers: 0, likeinstagram: 0, followers: 0,
            tweets: 0, followersTwitter: 0, snaps: 0, friendsSnapchat: 0
        };
        Object.keys(initialProps).forEach(prop => {
            if (typeof user[prop] === 'undefined') user[prop] = initialProps[prop];
        });

        if (command === 'work') {
            let lastyoutuber = user.lastyoutuber || 0;
            if (Date.now() - lastyoutuber < cooldown) {
                let remainingTime = cooldown - (Date.now() - lastyoutuber);
                let remainingTimeString = formatCooldown(remainingTime);
                return conn.sendMessage(m.chat.id, `Anda harus menunggu *${remainingTimeString}* sebelum melakukan pekerjaan lagi.`, {
                    reply_to_message_id: m.message_id,
                    parse_mode: 'Markdown'
                });
            }

            const caption = `*「 P E K E R J A A N 」*\n\n` +
                            ` • Youtuber\n` +
                            ` • Instagram\n` +
                            ` • Twitter\n` +
                            ` • Snapchat\n\n` +
                            `Gunakan */work [nama pekerjaan]*\nContoh: */work youtuber*`;

            user.lastyoutuber = Date.now();
            
            switch (type) {
                case 'youtuber':
                    let randomSubscribers = Math.floor(Math.random() * (50 - 10 + 1)) + 10;
                    let randomViewers = Math.floor(Math.random() * (1000 - 500 + 1)) + 500;
                    user.subscribers += randomSubscribers;
                    user.viewers += randomViewers;
                    conn.sendMessage(m.chat.id, `*—[ Hasil Jadi Seleb YouTuber Untuk ${userTag} ]—*\n 🎉 Subscribers Baru = [ ${randomSubscribers} ]\n 👀 Penonton Baru = [ ${randomViewers} ]\n 💼 Total Subscribers Sekarang : ${user.subscribers}\n 👀 Total Penonton Sekarang : ${user.viewers}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                    break;
                case 'instagram':
                    let randomLikes = Math.floor(Math.random() * (1000 - 500 + 1)) + 500;
                    let randomFollowers = Math.floor(Math.random() * (100 - 50 + 1)) + 50;
                    user.likeinstagram += randomLikes;
                    user.followers += randomFollowers;
                    conn.sendMessage(m.chat.id, `*—[ Hasil Jadi Seleb Instagram Untuk ${userTag} ]—*\n❤️ Like Baru: ${randomLikes}\n👥 Pengikut Baru: ${randomFollowers}\n💖 Total Like: ${user.likeinstagram}\n👤 Total Pengikut: ${user.followers}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                    break;
                case 'twitter':
                    let randomTweets = Math.floor(Math.random() * (100 - 50 + 1)) + 50;
                    let randomFollowersTwitter = Math.floor(Math.random() * (1000 - 500 + 1)) + 500;
                    user.tweets += randomTweets;
                    user.followersTwitter += randomFollowersTwitter;
                    conn.sendMessage(m.chat.id, `*—[ Hasil Jadi Seleb Twitter Untuk ${userTag} ]—*\n🐦 Tweets Baru: ${randomTweets}\n👤 Pengikut Baru: ${randomFollowersTwitter}\n👥 Total Tweets: ${user.tweets}\n👤 Total Pengikut: ${user.followersTwitter}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                    break;
                case 'snapchat':
                    let randomSnaps = Math.floor(Math.random() * (100 - 50 + 1)) + 50;
                    let randomFriendsSnapchat = Math.floor(Math.random() * (1000 - 500 + 1)) + 500;
                    user.snaps += randomSnaps;
                    user.friendsSnapchat += randomFriendsSnapchat;
                    conn.sendMessage(m.chat.id, `*—[ Hasil Jadi Seleb Snapchat Untuk ${userTag} ]—*\n📸 Snaps Baru: ${randomSnaps}\n👤 Teman Baru: ${randomFriendsSnapchat}\n👥 Total Snaps: ${user.snaps}\n👤 Total Teman: ${user.friendsSnapchat}`, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                    break;
                default:
                    await conn.sendMessage(m.chat.id, caption, { reply_to_message_id: m.message_id, parse_mode: 'Markdown' });
                    return;
            }
            await saveDatabase(db);
        }
    } catch (err) {
        console.error("Error in work plugin:", err);
        conn.sendMessage(m.chat.id, "Terjadi kesalahan saat memproses perintah.", { reply_to_message_id: m.message_id });
    }
};

handler.help = ['work'];
handler.tags = ['rpg'];
handler.command = ['work'];
handler.register = true;
handler.rpg = true;

export default handler;