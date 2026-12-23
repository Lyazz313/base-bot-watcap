import { TwitterApi } from 'twitter-api-v2';
import { config } from '../settings.js';
import chalk from 'chalk';

let client = null;
let v1Client = null;

try {
  if (!config.appKey || !config.appSecret || !config.accessToken || !config.accessSecret) {
    throw new Error('Kredensial API tidak lengkap di dalam file storage/.env');
  }

  const twitterClient = new TwitterApi({
    appKey: config.appKey,
    appSecret: config.appSecret,
    accessToken: config.accessToken,
    accessSecret: config.accessSecret,
  });

  client = twitterClient.v2;
  v1Client = twitterClient.v1;

  console.log(chalk.green('[SUCCESS] Berhasil menginisialisasi Twitter API Client.'));
} catch (error) {
  console.error(chalk.red('[ERROR] Gagal menginisialisasi Twitter API Client:'), error.message);
  process.exit(1);
}

export { client, v1Client };