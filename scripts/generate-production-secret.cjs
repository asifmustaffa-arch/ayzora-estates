const crypto = require('node:crypto');
const fs = require('node:fs');
const readline = require('node:readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Create your administrator password: ', (password) => {

    if (password.length < 12) {
        console.log('Password must contain at least 12 characters.');
        rl.close();
        return;
    }

    const iterations = 100000;
    const salt = crypto.randomBytes(16);

    const hash = crypto.pbkdf2Sync(
        password,
        salt,
        iterations,
        32,
        'sha256'
    );

    const passwordHash = [
        'pbkdf2_sha256',
        iterations,
        salt.toString('hex'),
        hash.toString('hex')
    ].join('$');

    const sessionSecret = crypto.randomBytes(32).toString('hex');

    const content =
        `ADMIN_PASSWORD_HASH="${passwordHash}"\n` +
        `ADMIN_SESSION_SECRET="${sessionSecret}"\n`;

    try {
        fs.writeFileSync('.env.production', content, {
            flag: 'wx'
        });

        console.log('Administrator secrets created successfully.');
        console.log('Secrets saved privately in .env.production.');
    } catch (error) {
        console.error('Could not create secrets:', error.message);
    }

    rl.close();
});