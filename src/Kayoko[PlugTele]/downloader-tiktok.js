import axios from 'axios'
import * as cheerio from 'cheerio'
import FormData from 'form-data'
import moment from 'moment-timezone'
import { fileURLToPath } from 'url'
import qs from 'qs'

// --- KODE SCAPER UNTUK TIKTOK ---

async function tiktokV1(query) {
  const encodedParams = new URLSearchParams()
  encodedParams.set('url', query)
  encodedParams.set('hd', '1')

  const { data } = await axios.post('https://tikwm.com/api/', encodedParams, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      Cookie: 'current_language=en',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36'
    }
  })

  return data
}

async function tiktokV2(query) {
  const form = new FormData()
  form.append('q', query)

  const { data } = await axios.post('https://savetik.co/api/ajaxSearch', form, {
    headers: {
      ...form.getHeaders(),
      'Accept': '*/*',
      'Origin': 'https://savetik.co',
      'Referer': 'https://savetik.co/en2',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36',
      'X-Requested-With': 'XMLHttpRequest'
    }
  })

  const rawHtml = data.data
  const $ = cheerio.load(rawHtml)
  const title = $('.thumbnail .content h3').text().trim()
  const thumbnail = $('.thumbnail .image-tik img').attr('src')
  const video_url = $('video#vid').attr('data-src')

  const slide_images = []
  $('.photo-list .download-box li').each((_, el) => {
    const imgSrc = $(el).find('.download-items__thumb img').attr('src')
    if (imgSrc) slide_images.push(imgSrc)
  })

  return { title, thumbnail, video_url, slide_images }
}

const handler = async ({ conn, m, args }) => {
  const chatId = m.chat.id
  const messageId = m.message_id
  const text = args.join(' ')

  if (!text) return conn.sendMessage(chatId, 'masukin url tiktok woy, contoh : /tiktok https://vt.tiktok.com/xxxxxx', {
    reply_to_message_id: messageId
  })

  const loadingMessage = await conn.sendMessage(chatId, '⏳ Sedang memproses video...', {
    reply_to_message_id: messageId
  })

  try {
    let res = null
    let images = []

    try {
      const dataV1 = await tiktokV1(text)
      if (dataV1?.data) {
        const d = dataV1.data
        if (Array.isArray(d.images) && d.images.length > 0) {
          images = d.images
        } else if (Array.isArray(d.image_post) && d.image_post.length > 0) {
          images = d.image_post
        }
        res = {
          title: d.title,
          region: d.region,
          duration: d.duration,
          create_time: d.create_time,
          play_count: d.play_count,
          digg_count: d.digg_count,
          comment_count: d.comment_count,
          share_count: d.share_count,
          download_count: d.download_count,
          author: {
            unique_id: d.author?.unique_id,
            nickname: d.author?.nickname
          },
          music_info: {
            title: d.music_info?.title,
            author: d.music_info?.author
          },
          cover: d.cover,
          play: d.play,
          hdplay: d.hdplay,
          wmplay: d.wmplay
        }
      }
    } catch (e) {
      console.error('❌ TikTokV1 failed, falling back to V2:', e.message)
    }
    
    if (!res) {
      try {
        const dataV2 = await tiktokV2(text)
        if (dataV2.video_url || (Array.isArray(dataV2.slide_images) && dataV2.slide_images.length > 0)) {
          res = {
            title: dataV2.title,
            cover: dataV2.thumbnail,
            play: dataV2.video_url
          }
          if (Array.isArray(dataV2.slide_images)) {
            images = dataV2.slide_images
          }
        }
      } catch (e) {
        console.error('❌ TikTokV2 failed:', e.message)
      }
    }

    if (!res) {
      await conn.deleteMessage(chatId, loadingMessage.message_id)
      return conn.sendMessage(chatId, '❌ Gagal mengambil data video dari TikTok.', {
        reply_to_message_id: messageId
      })
    }
    
    const time = res.create_time
      ? moment.unix(res.create_time).tz('Asia/Jakarta').format('dddd, D MMMM YYYY [pukul] HH:mm:ss')
      : '-'

    // Fungsi untuk meng-escape karakter Markdown
    const escapeMarkdown = (str) => {
        if (typeof str !== 'string') return str;
        return str.replace(/([_*`[\]()])/g, '\\$1');
    };

    const caption = `*Video tiktok info*
*Judul :* ${escapeMarkdown(res.title || '-')}
*Region :* ${escapeMarkdown(res.region || 'N/A')}
*Durasi :* ${escapeMarkdown(res.duration || '-')}s
*Waktu Upload :* ${escapeMarkdown(time)}

*Statistik*
*Views :* ${formatShortNumber(res.play_count)}
*Likes :* ${formatShortNumber(res.digg_count)}
*komentar :* ${formatShortNumber(res.comment_count)}
*Share :* ${formatShortNumber(res.share_count)}
*Downloads :* ${formatShortNumber(res.download_count)}

*Author*
*Username :* ${escapeMarkdown(res.author?.unique_id || '-')}
*Nama :* ${escapeMarkdown(res.author?.nickname || '-')}`

    const videoUrl = res.play || res.hdplay || res.wmplay;

    if (images.length > 0) {
      const mediaGroup = images.map((img, index) => ({
        type: 'photo',
        media: img,
        caption: index === 0 ? caption : '',
        parse_mode: 'Markdown'
      }));
      await conn.sendMediaGroup(chatId, mediaGroup, { reply_to_message_id: messageId });
    } else if (videoUrl) {
      await conn.sendVideo(chatId, videoUrl, { caption: caption, reply_to_message_id: messageId, parse_mode: 'Markdown' });
    } else {
        await conn.sendMessage(chatId, '❌ Gagal mendapatkan link video.', {
            reply_to_message_id: messageId
        });
    }
    
    await conn.deleteMessage(chatId, loadingMessage.message_id);

  } catch (error) {
    await conn.deleteMessage(chatId, loadingMessage.message_id);
    conn.sendMessage(chatId, `❌ Eror kak : ${error.message}`, { reply_to_message_id: messageId });
  }
}

const formatShortNumber = (number) => {
    if (number >= 1000000) {
        return (number / 1000000).toFixed(1) + "M";
    } else if (number >= 1000) {
        return (number / 1000).toFixed(1) + "K";
    }
    return number.toString();
}

handler.command = ["tiktok", "tt", "ttdl"];
handler.help = ["tiktok <url>"];
handler.tags = ["downloader"];
export default handler;