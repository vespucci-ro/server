import play from 'play-dl';

async function test(url) {
    try {
        console.log('Testing URL with play-dl:', url);

        // play-dl doesn't need much config by default, but we can set user agent
        const info = await play.video_info(url);
        console.log('Title:', info.video_details.title);

        const stream = await play.stream(url);
        if (stream) {
            console.log('Stream found! Type:', stream.type);
            console.log('Stream URL starts with:', stream.url.substring(0, 100));
        } else {
            console.log('No stream found.');
        }
    } catch (err) {
        console.error('Error:', err.message);
        if (err.stack) console.error(err.stack);
    }
}

test('https://www.youtube.com/watch?v=l3BN8DmmWJ0');
