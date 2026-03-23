async function test(videoId) {
    try {
        console.log('Testing Manual Parse for videoId:', videoId);
        const url = `https://www.youtube.com/watch?v=${videoId}`;

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
            }
        });

        const html = await response.text();

        if (html.includes('Sign in to confirm you’re not a bot')) {
            console.error('FAILED: Hit bot detection in HTML.');
            return;
        }

        // Try to find ytInitialPlayerResponse
        const match = html.match(/ytInitialPlayerResponse\s*=\s*({.+?});/);
        if (match) {
            const data = JSON.parse(match[1]);
            console.log('SUCCESS: Found player response!');
            console.log('Title:', data.videoDetails?.title);

            const streamingData = data.streamingData;
            if (streamingData) {
                console.log('Found streaming data!');
                const format = streamingData.formats?.find(f => f.itag === 18) || streamingData.formats?.[0];
                if (format && format.url) {
                    console.log('SUCCESS: Direct URL found!');
                    console.log('URL starts with:', format.url.substring(0, 100));
                } else if (streamingData.hlsManifestUrl) {
                    console.log('Found HLS Manifest URL:', streamingData.hlsManifestUrl);
                } else {
                    console.log('No direct URL or HLS manifest found (signatures likely encrypted).');
                }
            } else {
                console.log('No streaming data in response.');
            }
        } else {
            console.log('ytInitialPlayerResponse not found in HTML.');
            // Dump slice of HTML for debugging
            console.log('HTML slice:', html.substring(0, 500));
        }

    } catch (err) {
        console.error('Error:', err.message);
    }
}

test('l3BN8DmmWJ0');
