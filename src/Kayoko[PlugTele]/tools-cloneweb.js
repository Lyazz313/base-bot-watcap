import fetch from "node-fetch";

const SaveWeb2zip = async (link, options = {}) => {
    const apiUrl = "https://copier.saveweb2zip.com";
    let attempts = 0;
    let md5;

    try {
        const copyResponse = await fetch(`${apiUrl}/api/copySite`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
                Referer: "https://saveweb2zip.com/en"
            },
            body: JSON.stringify({
                url: link,
                renameAssets: options.renameAssets || false,
                saveStructure: options.saveStructure || false,
                alternativeAlgorithm: options.alternativeAlgorithm || false,
                mobileVersion: options.mobileVersion || false
            })
        });

        const copyResult = await copyResponse.json();
        md5 = copyResult.md5;

        if (!md5) throw new Error("Failed to retrieve MD5 hash");

        while (attempts < 10) {
            const statusResponse = await fetch(`${apiUrl}/api/getStatus/${md5}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
                    Referer: "https://saveweb2zip.com/en"
                }
            });

            const statusResult = await statusResponse.json();
            if (statusResult.isFinished) {
                const downloadResponse = await fetch(`${apiUrl}/api/downloadArchive/${md5}`, {
                    method: "GET",
                    headers: {
                        "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
                        Referer: "https://saveweb2zip.com/en"
                    }
                });

                const buffer = await downloadResponse.arrayBuffer();
                const fileName = `${md5}.zip`;
                return {
                    fileName: fileName,
                    buffer: buffer,
                    link: `${apiUrl}/api/downloadArchive/${md5}`
                };
            }

            await new Promise(resolve => setTimeout(resolve, 60000));
            attempts++;
        }

        throw new Error("Timeout: Max attempts reached without completion");
    } catch (error) {
        console.error("Error:", error);
        return null;
    }
};

let handler = async ({ conn, m, args }) => {
    try {
        const text = args.length ? args.join(" ") : m.reply_to_message?.text || null;
        if (!text) {
            return conn.sendMessage(m.chat.id, `Linknya mana, Senpai?\n\nContoh: */cloneweb https://google.com*`, {
                reply_to_message_id: m.message_id,
                parse_mode: 'Markdown'
            });
        }

        const urlPattern = /https?:\/\/[^\s]+/;
        const match = text.match(urlPattern);
        const url = match ? match[0] : null;
        if (!url) {
            return conn.sendMessage(m.chat.id, "❌ URL tidak ditemukan dalam teks.", {
                reply_to_message_id: m.message_id
            });
        }

        const loadingMessage = await conn.sendMessage(m.chat.id, "⏳ Sedang mengunduh file...", {
            reply_to_message_id: m.message_id
        });
        
        const result = await SaveWeb2zip(url);

        await conn.deleteMessage(m.chat.id, loadingMessage.message_id);

        if (!result) {
            return conn.sendMessage(m.chat.id, "❌ Terjadi kesalahan saat mengunduh file.", {
                reply_to_message_id: m.message_id
            });
        }

        const caption = "✅ Success Downloaded";
        const filename = url.replace(/https?:\/\//, '').split('/')[0] + '.zip';

        await conn.sendDocument(m.chat.id, Buffer.from(result.buffer), {
            caption: caption,
            fileName: filename,
            contentType: "application/zip",
            reply_to_message_id: m.message_id
        });
        
    } catch (e) {
        console.error("Error in cloneweb plugin:", e);
        conn.sendMessage(m.chat.id, `❌ Terjadi error: ${e.message}`, {
            reply_to_message_id: m.message_id
        });
    }
};

handler.help = ["cloneweb <url>"];
handler.tags = ["premium"];
handler.command = ["cloneweb"];
handler.premium = true;

export default handler;