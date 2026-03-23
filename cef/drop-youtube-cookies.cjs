const { google } = require('googleapis');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const fs = require('fs');
const path = require('path');

puppeteer.use(StealthPlugin());

const CONFIG = {
    clientId: '1013818162396-qgbqq6npc6e33c79igecnc3de0ascb14.apps.googleusercontent.com',
    clientSecret: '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',
    refreshToken: '1//04dc24LblyT0yCgYIARAAGAQSNwF-L9IrIrRXrhTzIAFow6htokdXB9Gu1VsWluFGXtDaVpE6xczU4BCFipO8CiVgp-pVz9y8HBw',
    cookiePath: path.join(__dirname, 'youtube_cookies.json'),
    netscapePath: path.join(__dirname, 'youtube_cookies.txt')
};

async function dropYoutubeCookies() {
    const oauth2Client = new google.auth.OAuth2(
        CONFIG.clientId,
        CONFIG.clientSecret,
        'https://developers.google.com/oauthplayground'
    );

    oauth2Client.setCredentials({ refresh_token: CONFIG.refreshToken });

    try {
        console.log("🔄 Refreshing Access Token...");
        const { token } = await oauth2Client.getAccessToken();

        console.log("🌐 Launching Stealth Browser...");
        const browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        await page.setExtraHTTPHeaders({ 'Authorization': `Bearer ${token}` });

        console.log("📥 Establishing session on YouTube...");
        await page.goto('https://www.youtube.com', { waitUntil: 'networkidle2', timeout: 60000 });
        
        await new Promise(r => setTimeout(r, 5000));
        await page.evaluate(() => window.scrollBy(0, 500));
        await new Promise(r => setTimeout(r, 2000));

        const cookies = await page.cookies();
        fs.writeFileSync(CONFIG.cookiePath, JSON.stringify(cookies, null, 2));

        let netscape = "# Netscape HTTP Cookie File\n";
        cookies.forEach(c => {
            const sub = c.domain.startsWith('.') ? 'TRUE' : 'FALSE';
            const secure = c.secure ? 'TRUE' : 'FALSE';
            const expiry = (c.expires && c.expires > 0) ? Math.floor(c.expires) : 2147483647; 
            netscape += `${c.domain}\t${sub}\t${c.path}\t${secure}\t${expiry}\t${c.name}\t${c.value}\n`;
        });
        fs.writeFileSync(CONFIG.netscapePath, netscape);

        console.log(`✅ SUCCESS: Cookies saved and converted to Netscape format.`);
        await browser.close();
    } catch (err) {
        console.error("❌ Error dropping cookies:", err.message);
    }
}

dropYoutubeCookies();
