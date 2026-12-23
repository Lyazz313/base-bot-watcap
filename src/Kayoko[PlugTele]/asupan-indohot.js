// Fungsi helper untuk memilih item acak dari array
function pickRandom(list) {
  return list[Math.floor(list.length * Math.random())]
}

const hot = [
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri\n\nhttps://www.mediafire.com/file/h2nygxbyb6n9cyo/VID-20210107-WA1468.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/pk8hozohzdc076c/VID-20210107-WA1466.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/112q3u286tnvzjo/VID-20210107-WA1467.3gp/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/arpphhxsv94ak0r/VID-20210107-WA1462.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/us3f4j62emftbrf/VID-20210107-WA1463.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/v4033tkl16hgf2b/VID-20210107-WA1459.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/3scnim6d1x4b8ie/VID-20210107-WA1461.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/dx9tklonu0eq36w/VID-20210107-WA1464.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/aipi6xisyppe751/VID-20210107-WA1465.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/snwja297dv4zvtl/VID-20210107-WA0036.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/60dqek0mqhyt6rn/VID-20210107-WA1530.mp4/file',
'*SANGEAN AOWKWKO*\nNih Link Kak Download Sendiri Jing\n\nhttps://www.mediafire.com/file/ni2mcdknb6zn50t/VID-20210107-WA1532.mp4/file',
]

let handler = async ({ conn, m }) => {
	
	const loadingMessage = await conn.sendMessage(m.chat.id, '⏳ Sedang memproses...', {
        reply_to_message_id: m.message_id
    });
    
    conn.sendMessage(m.chat.id, pickRandom(hot), {
        reply_to_message_id: m.message_id,
        parse_mode: 'Markdown'
    });
    
    await conn.deleteMessage(m.chat.id, loadingMessage.message_id);
}
handler.help = ['indohot']
handler.tags = ['asupan']
handler.command = ['indohot']
handler.premium = true

export default handler