import ytdl from '@distube/ytdl-core';

const requestOptions = {
    headers: {
        'User-Agent': 'com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iOS 17_5_1 like Mac OS X; en_US)',
        'X-Goog-Api-Format-Version': '2',
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
    }
};

async function test(url) {
    try {
        console.log('Testing URL:', url);
        const info = await ytdl.getInfo(url, { requestOptions });
        console.log('Title:', info.videoDetails.title);

        const format = ytdl.chooseFormat(info.formats, {
            quality: 'highest',
            filter: 'audioandvideo'
        });

        if (format) {
            console.log('Found format:', format.mimeType, 'Quality:', format.qualityLabel);
        } else {
            console.log('No audioandvideo format found.');
        }
    } catch (error) {
        console.error('Error occurred:', error.message);
    }
}

const urls = [
    'https://www.youtube.com/watch?v=l3BN8DmmWJ0', // Tzanca (Restricted)
];

async function runTests() {
    for (const url of urls) {
        await test(url);
        console.log('---');
    }
}

runTests();
