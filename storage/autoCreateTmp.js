import fs from 'fs';
import path from 'path';
import chalk from 'chalk';

const currentDir = process.cwd();
const tmpDir = path.join(currentDir, 'tmp');
const clanFilePath = path.join(currentDir, 'storage', 'clan.json');

if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
    console.log(chalk.green.bold('Folder TMP telah dibuat.'));
} else {
    console.log(chalk.yellow.bold('Folder TMP sudah ada.'));
}

if (!fs.existsSync(clanFilePath)) {
    const initialData = {
        "clans": {},
        "members": {}
    };

    fs.writeFileSync(clanFilePath, JSON.stringify(initialData, null, 2)); 
    console.log(chalk.green.bold('File clan.json telah dibuat dengan isi yang diinginkan.'));
} else {
    console.log(chalk.yellow.bold('File clan.json sudah ada.'));
}