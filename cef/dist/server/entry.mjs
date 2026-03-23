import { renderers } from './renderers.mjs';
import { c as createExports, s as serverEntrypointModule } from './chunks/_@astrojs-ssr-adapter_x99ft6wn.mjs';
import { manifest } from './manifest_DkK5M-xe.mjs';

const serverIslandMap = new Map();;

const _page0 = () => import('./pages/_image.astro.mjs');
const _page1 = () => import('./pages/api/cache-tracker.astro.mjs');
const _page2 = () => import('./pages/api/camera/save-photo.astro.mjs');
const _page3 = () => import('./pages/api/camera/save-video.astro.mjs');
const _page4 = () => import('./pages/api/camera-photo.astro.mjs');
const _page5 = () => import('./pages/api/elevenlabs-tts.astro.mjs');
const _page6 = () => import('./pages/api/vehicle-screenshot.astro.mjs');
const _page7 = () => import('./pages/api/vehicles.astro.mjs');
const _page8 = () => import('./pages/api/youtube-info.astro.mjs');
const _page9 = () => import('./pages/api/youtube-related.astro.mjs');
const _page10 = () => import('./pages/api/youtube-search.astro.mjs');
const _page11 = () => import('./pages/api/youtube-stream.astro.mjs');
const _page12 = () => import('./pages/phonevideos/_id_.webm.astro.mjs');
const _page13 = () => import('./pages/index.astro.mjs');
const pageMap = new Map([
    ["node_modules/astro/dist/assets/endpoint/node.js", _page0],
    ["src/pages/api/cache-tracker.ts", _page1],
    ["src/pages/api/camera/save-photo.ts", _page2],
    ["src/pages/api/camera/save-video.ts", _page3],
    ["src/pages/api/camera-photo.ts", _page4],
    ["src/pages/api/elevenlabs-tts.ts", _page5],
    ["src/pages/api/vehicle-screenshot.ts", _page6],
    ["src/pages/api/vehicles.ts", _page7],
    ["src/pages/api/youtube-info.ts", _page8],
    ["src/pages/api/youtube-related.ts", _page9],
    ["src/pages/api/youtube-search.ts", _page10],
    ["src/pages/api/youtube-stream.ts", _page11],
    ["src/pages/phonevideos/[id].webm.ts", _page12],
    ["src/pages/index.astro", _page13]
]);

const _manifest = Object.assign(manifest, {
    pageMap,
    serverIslandMap,
    renderers,
    actions: () => import('./noop-entrypoint.mjs'),
    middleware: () => import('./_noop-middleware.mjs')
});
const _args = {
    "mode": "standalone",
    "client": "file:///root/server/cef/dist/client/",
    "server": "file:///root/server/cef/dist/server/",
    "host": false,
    "port": 4321,
    "assets": "_astro",
    "experimentalStaticHeaders": false
};
const _exports = createExports(_manifest, _args);
const handler = _exports['handler'];
const startServer = _exports['startServer'];
const options = _exports['options'];
const _start = 'start';
if (Object.prototype.hasOwnProperty.call(serverEntrypointModule, _start)) {
	serverEntrypointModule[_start](_manifest, _args);
}

export { handler, options, pageMap, startServer };
