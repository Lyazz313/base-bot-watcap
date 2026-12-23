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


import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { join, dirname } from 'path';
import { fork } from 'child_process';
import { createInterface } from 'readline';
import { watchFile, unwatchFile } from 'fs';
import http from 'http';
import yargs from 'yargs';
import cfonts from 'cfonts';
import chalk from 'chalk';
import { config } from './settings.js';

const { say } = cfonts;

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const author = global.author;
const { name } = require(join(__dirname, './package.json'));

setTimeout(() => {
  console.clear();
  say('Kayoko\nMultiverse🌿', {
    font: 'shade',
    align: 'left',
    gradient: ['blue', 'green'],
  });
}, 1400);

setTimeout(() => {
  say(`Kayoko Multiverse By ${author}`, {
    font: 'console',
    align: 'left',
    gradient: ['blue', 'green'],
  });
}, 1400);

const processes = new Map();
const rl = createInterface(process.stdin, process.stdout);

function start(file, name) {
  const args = [join(__dirname, file), ...process.argv.slice(2)];
  const child = fork(args[0], args.slice(1));

  processes.set(name, {
    child,
    file,
    name,
    args
  });

  setTimeout(() => {
    say([process.argv[0], ...args].join(' '), {
      font: 'console',
      align: 'left',
      gradient: ['red', 'magenta'],
    });
  }, 1400);

  child.on('message', handleMessage.bind(null, name));
  child.on('exit', handleExit.bind(null, name));

  const opts = yargs(process.argv.slice(2)).exitProcess(false).parse();
  if (!opts['test']) {
    rl.on('line', line => child.send(line.trim()));
  }
}

function handleMessage(name, data) {
  console.log(`[Success - ${name}]`, data);
}

function handleExit(name, code) {
  console.error(`Child Process ${name} Exited with Code:`, code);
  const processInfo = processes.get(name);
  if (!processInfo) return;

  if (code !== 0) {
    restart(name);
  } else {
    watchFile(processInfo.args[0], () => {
      unwatchFile(processInfo.args[0]);
      restart(name);
    });
  }
}

function restart(name) {
  const processInfo = processes.get(name);
  if (processInfo) {
    processInfo.child.kill();
    processes.delete(name);
    start(processInfo.file, processInfo.name);
  }
}

// Whatsapp Bot
start('Kayoko[WA].js', 'WhatsApp');
setTimeout(() => {
  console.log(chalk.green('✅ Berhasil menjalan kan bot whatsapp!'));
}, 1400);

// Telegram Bot
if (global.telegramBotToken && typeof global.telegramBotToken === 'string' && global.telegramBotToken.trim().length > 10) {
  start('Kayoko[TL].js', 'Telegram');
  setTimeout(() => {
    console.log(chalk.green('✅ Berhasil menjalan kan bot telegram!')), 1400
  });
} else {
  setTimeout(() => {
    console.warn(chalk.red('⚠️ Token Bot telegram tidak di temukan, bot tidak bisa di jalan kan'));
  }, 1400);
}

// Discord Bot
if (config.token && typeof config.token === 'string' && config.token.trim().length > 10) {
  start('Kayoko[DC].js', 'Discord');
  setTimeout(() => {
    console.log(chalk.green('✅ Berhasil menjalan kan bot discord!'));
  }, 1400);
} else {
  setTimeout(() => {
    console.warn(chalk.red('⚠️ Token Bot Discord tidak di temukan, bot tidak bisa di jalan kan'));
  }, 1400);
}
