import ytdl from '@distube/ytdl-core';

async function test(url) {
    try {
        console.log('Testing URL:', url);
        const info = await ytdl.getInfo(url);
        console.log('Title:', info.videoDetails.title);

        const format = ytdl.chooseFormat(info.formats, {
            quality: 'highest',
            filter: 'audioandvideo'
        });

        if (format) {
            console.log('Found format:', format.mimeType, 'Quality:', format.qualityLabel);
        } else {
            console.log('No audioandvideo format found.');
            console.log('Available formats:', info.formats.map(f => `${f.mimeType} (${f.qualityLabel})`).join(', '));
        }
    } catch (error) {
        console.error('Error occurred:', error);
    }
}

const urls = [
    'https://www.youtube.com/watch?v=l3BN8DmmWJ0', // Tzanca (Restricted)
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ', // Big Buck Bunny
    'https://www.youtube.com/watch?v=jNQXAC9IVRw'  // Me at the zoo
];

async function runTests() {
    for (const url of urls) {
        await test(url);
        console.log('---');
    }
}

runTests();
