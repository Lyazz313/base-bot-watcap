/*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌿 KAYOKO MULTIVERSE - SYSTEM CORE 🌿
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[ 👑 DEVELOPER ]
➤ alyadziruスジ |•| Ceo Founder XiaZira_Floryn Communityy

[ 📢 OFFICIAL CHANNEL ]
➤ https://whatsapp.com/channel/0029VbBzTBQCBtx7cp7d2l2T

[ 🌏 COMMUNITY ]
➤ XiaZira Floryn Community 🌊

[ 🎵 TIKTOK ]
➤ https://tiktok.com/@piuciyu

[ 📸 INSTAGRAM ]
➤ https://instagram.com/yui_risu67

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🍃 Powered By Nature Technology 🍃
⚡ Kayoko Engine • Multiverse Edition
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/


import { watchFile, unwatchFile } from 'fs'
import chalk from 'chalk'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

//----------------------------------//
// [ SET TYPE MENU MU ] //
global.typemenu = 'button'
// [ tersedia menu ] :
// * button
// * slide
// * text
// * gif
// * photo
//////////////////////////////////////

//----------------------------------//

//----------------------------------//

global.owner = [
  ['6285973056944', true],
  ['6281228372306', true],
  ['628811147684', true],
  ['6289508070064', true],
  ['6283180228921', true]
]
global.kontakowner = ["6285973056944"]
global.ownerTele = [
  ['8205437798', true],
  ['8216633781', true],
  ['8395615481', true],
  ['6455588403', true]
]
global.mods = ["6285973056944"]
global.prems = ["6285973056944"]

global.nobisnis = '6283180228921' // set nomor bisnis anda
//----------------------------------//
//  SETUP BOT  //
//----------------------------------//
dotenv.config({ path: './storage/.env' })

export const config = {
  // start config discord
  token: process.env.TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  prefix: process.env.PREFIX || '/',
  slug: process.env.PAKASIR_SLUG,
  apikey: process.env.PAKASIR_APIKEY,
  // end config discord
  redsw: true,
  redswrc: true
} // setup token discord di './storage/.env' 
export const init = {
  session: "./KayokoSession",
  customPair: "SHIRAISU"
};

global.iddc = process.env.TOKEN,
global.telegramBotToken = '' // isi token bot telegram mu disini (8375346406:AAFWQNR09bOKPShZ565mCkIQoqwTJviALBE)
global.telegramChatUsn = '' // isi usn chat bot telegram mu disini (misal: @XiaZira_Floryn_Bot)

//================[ UTAMA ]===================//
global.author = 'KMV Comunityy'

global.prefa = ['!', '.', ',', '/', '#']
global.botdate = '24 Maret 2023'
global.wait = '*🌿 wait for your request. . .*' // Loading Message
global.namaOwner = 'alyadziru'
global.namaOwner2 = 'Nexiro'
global.botname = 'kayoko 2025-2026 - AI'
global.namebot = 'Kayoko Multiverse - AI Multifunctional'
global.wm = 'KMV Comunityy'
global.textbot = `Powered By XiaZira Floryn🌿`
global.packname = `Kayoko Multiverse`
global.listo = '*permintaan mu telah selesai senseii!*'
global.namechannel = 'XiaZira FLoryn Comunity🌊'
global.comunity = 'XiaZira FLoryn Comunity🌊'
//================[ UTAMA ]===================//

global.version = '4.0.0'

//=-=-=-=-=-=-= PAYMENT =-=-=-=-=-=-=//
global.dana = "085973056944"
global.namaDana = "alyadziru"
global.gopay = "0895326649294"
global.namaGopay = "alyadziru ceo xiazira team"
global.qris = "https://files.catbox.moe/aphhph.jpg"

//=-=-=-=-=-=-=IMAGE=-=-=-=-=-=-=//
global.ownerProfile = 'https://files.catbox.moe/lhto58.jpg'
global.thumbnail = 'https://files.catbox.moe/df6e7y.jpg'
global.catalogo = 'https://files.catbox.moe/29vyge.jpg'
global.miniurl = 'https://files.catbox.moe/0calck.jpg'
global.menu = 'https://files.catbox.moe/d2kxpk.jpg'
global.foto = 'https://files.catbox.moe/j4osbi.jpg'
global.gif = 'https://files.catbox.moe/fkh0tx.mp4'
global.fotorpg = 'https://files.catbox.moe/oxvyl7.jpg' // bg 2 kalau mau pake: https://files.catbox.moe/a5nfa6.jpg
global.mp3 = 'https://files.catbox.moe/io2pow.m4a'
global.gif = 'https://files.catbox.moe/fkh0tx.mp4'
global.ch = '120363424463194558@newsletter'
global.namach = 'XiaZira_Floryn |•| Quite Space Comunityy 🌠'
global.idgc = "120363326727896111@g.us"

//[=============[ SET LOGO ]==============]//
global.logo1 = 'https://files.catbox.moe/grkm11.jpg'
global.logo2 = 'https://files.catbox.moe/61p0dl.jpg'
global.logo3 = 'https://files.catbox.moe/lq15b0.jpg'
global.logo4 = 'https://files.catbox.moe/m4vw15.jpg'
global.sipolos = 'https://telegra.ph/file/ee60957d56941b8fdd221.jpg'

//[=============[ SOSIAL MEDIA ]=============]//
global.tt = 'https://tiktok.com/@piuciyu'
global.ig = 'https://instagram.com/yui_risu67'
global.website = 'shiro-ourgalaxy.vercel.app'
global.email = 'xiazirafloryn-comp.@gmail.com'
global.gh = 'github.com/Lyazz313'
global.group = 'https://chat.whatsapp.com/C7ICOGRHziDL1YLzlQZmGa'
global.linkch = 'https://whatsapp.com/channel/0029VbBzTBQCBtx7cp7d2l2T'

//========= ~ WHATSAPP PTERODACTYL CONFIGURE ~ =========//
global.domain = "https://panel.pterodactyl.io" // ganti dengan domain panel pterodactyl mu
global.apikey = "" // ganti dengan api key akun admin mu
global.capikey = "" // ganti dengan api key akun client mu
global.nestid = "5"
global.loc = "1"
global.egg = "15"

// =========================================================================== //
// ======================== TELEGRAM BOT CONFIGURE =========================== //
// =========================================================================== //

export default {
  ownerId: '8395615481', // id tele owner
  ownerName: 'alyadziru',
  botName: 'Kayoko Multiverse',
  ch: 'XiaZira_Floryn Community 🌊',

  pakasir: {
    slug: 'xiazira_floryn',
    apikey: 'AoG9W470Wc5Kcyj0uX2aywb3NDbPS0kQ',
    expired: 10 // menit jangan tambahin ""(kutip) jir, ini string ntar eror
  },

  pterodactyl: {

    private: {
      domain: 'https://',
      apikey: '-',
      capikey: '-',
      nestid: 5,
      egg: 15,
      loc: 1
    },

    public: {
      domain: 'https://',
      apikey: '-',
      capikey: '-',
      nestid: 5,
      egg: 15,
      loc: 1
    }
  },
  channelId: '@xiaziracomp',
  ch: 'XiaZira Floryn Community 🌊',

  RESSELER: '-',
  RESELLER_WA: '-',

  prices: {

    resseller: 6000,
    ressellerpv: 12000,
    adp: 15000,
    script: 45000,
    am: 1000,

    panel: {

      public: {
        '1gb': 500,
        '2gb': 1000,
        '3gb': 1500,
        '4gb': 2000,
        '5gb': 2500,
        '6gb': 3000,
        '7gb': 3500,
        '8gb': 4000,
        '9gb': 4500,
        '10gb': 5000,
        'unlimited': 5000,
      },

      private: {
        '1gb': 1000,
        '2gb': 2000,
        '3gb': 3000,
        '4gb': 4000,
        '5gb': 5000,
        '6gb': 6000,
        '7gb': 7000,
        '8gb': 8000,
        '9gb': 9000,
        '10gb': 9500,
        'unlimited': 10000
      }
    }
  }
}
// ============================= END TELEGRAM CONFIG ============================== //


// ========= APIKEY ========= //
global.btc = 'liana2407'
global.botcahxkey = 'Liana2407'
global.APIsfaa = 'https://api-faa.my.id'

global.maelyn = {
  domain: 'https://api.maelyn.sbs',
  key: 'lianaaza'
}

global.btc = {
  domain: 'https://api.botcahx.eu.org',
  key: 'Liana2407'
}

global.session = {}
global.schedules = {}
global.estilo = { key: { fromMe: false, participant: `0@s.whatsapp.net`, ...(false ? { remoteJid: "5219992095479-1625305606@g.us" } : {}) }, message: { orderMessage: { itemCount: -999999, status: 1, surface: 1, message: global.botname, orderTitle: 'Bang', thumbnail: global.catalogo, sellerJid: '0@s.whatsapp.net' } } }

global.multiplier = 69
global.maxwarn = '3' // batas peringatan
global.GoogleApi = 'AIzaSyCpyzdwwf1bO1tGaHvcSqYJuFEjC-G3q4c'; // ambil API google mu di: https://developers.google.com/custom-search/v1/overview
global.GoogleCx = 'f182a62e49a5f4904'; // ambil ID mu di: https://developers.google.com/custom-search/v1/overview#search_engine_id
// btw ini bole pake punya ku aja ko :v

global.floc = {
  "key": {
    "participant": '0@s.whatsapp.net',
    "remoteJid": '0@s.whatsapp.net',
    "fromMe": false,
    "id": "Halo",
  },
  "message": {
    "conversation": `*${global.namebot}*`,
  }
};
global.flaaa = [
  'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=water-logo&script=water-logo&fontsize=90&doScale=true&scaleWidth=800&scaleHeight=500&fontsize=100&fillTextColor=%23000&shadowGlowColor=%23000&backgroundColor=%23000&text=',
  'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=crafts-logo&fontsize=90&doScale=true&scaleWidth=800&scaleHeight=500&text=',
  'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=amped-logo&doScale=true&scaleWidth=800&scaleHeight=500&text=',
  'https://www6.flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=sketch-name&doScale=true&scaleWidth=800&scaleHeight=500&fontsize=100&fillTextType=1&fillTextPattern=Warning!&text=',
  'https://www6.flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=sketch-name&doScale=true&scaleWidth=800&scaleHeight=500&fontsize=100&fillTextType=1&fillTextPattern=Warning!&fillColor1Color=%23f2aa4c&fillColor2Color=%23f2aa4c&fillColor3Color=%23f2aa4c&fillColor4Color=%23f2aa4c&fillColor5Color=%23f2aa4c&fillColor6Color=%23f2aa4c&fillColor7Color=%23f2aa4c&fillColor8Color=%23f2aa4c&fillColor9Color=%23f2aa4c&fillColor10Color=%23f2aa4c&fillOutlineColor=%23f2aa4c&fillOutline2Color=%23f2aa4c&backgroundColor=%23101820&text=']
global.fetchApi = async function (endpoint, options = {}) {
  try {
    const defaultBaseURL = 'https://apii.asuma.my.id';
    const { method = 'GET', params = null, headers = {}, responseType = 'json' } = options;

    const defaultHeaders = {
      'User-Agent': 'Mozilla/5.0 (compatible; AsumaBot/1.0; +https://www.asuma.my.id)'
    };

    let url;
    if (endpoint.startsWith('/')) {
      url = `${defaultBaseURL}${endpoint}`;
    } else if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
      url = endpoint;
    } else {
      url = `${defaultBaseURL}/${endpoint}`;
    }

    const config = {
      method,
      url,
      headers: { ...defaultHeaders, ...headers },
      params,
      responseType,
      timeout: 100000
    };

    const response = await axios(config);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw {
        status: error.response.status,
        message: error.response.data?.error || error.response.statusText,
        data: error.response.data
      };
    } else if (error.request) {
      throw {
        status: 503,
        message: 'Service unavailable',
        error: error.message
      };
    } else {
      throw {
        status: 500,
        message: error.message
      };
    }
  }
};

let file = fileURLToPath(import.meta.url)
watchFile(file, () => {
  unwatchFile(file)
  console.log(chalk.redBright("New Update! 'setting.js'"))
  import(`${file}?update=${Date.now()}`)
})
