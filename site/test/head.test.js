import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const HOME = 'https://subotica.pavliukov.com/';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const head = html.slice(0, html.indexOf('</head>'));

/** @param {string} name The name or the property of a meta tag. */
function meta(name) {
    const tag = head.match(new RegExp(`<meta\\s+(?:name|property)="${name}"\\s+content="([^"]*)"`));
    assert.ok(tag, `${name} is missing`);
    return tag[1];
}

test('search engines and link previews get one title, description and address', () => {
    const title = head.match(/<title[^>]*>([^<]*)</)?.[1].trim();
    assert.equal(meta('og:title'), title);
    assert.equal(meta('og:description'), meta('description'));
    assert.equal(meta('og:url'), HOME);
    assert.ok(head.includes(`<link rel="canonical" href="${HOME}" />`));
});

test('the preview image is published at the size the page declares', () => {
    const image = meta('og:image');
    assert.ok(image.startsWith(HOME));
    const file = readFileSync(new URL(`../public/${image.slice(HOME.length)}`, import.meta.url));
    // The frame header of a baseline JPEG: marker, length, precision, height, width.
    const frame = file.indexOf(Buffer.from([0xff, 0xc0, 0x00, 0x11, 0x08]));
    assert.ok(frame > 0, 'not a baseline JPEG');
    assert.equal(file.readUInt16BE(frame + 5), Number(meta('og:image:height')));
    assert.equal(file.readUInt16BE(frame + 7), Number(meta('og:image:width')));
});

test('the structured data repeats what the page says', () => {
    const block = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(block);
    const graph = JSON.parse(block[1])['@graph'];
    const find = (type) => graph.find((node) => node['@type'] === type);
    assert.equal(find('WebSite').name, meta('og:site_name'));
    assert.equal(find('WebApplication').name, meta('og:title'));
    assert.equal(find('WebApplication').description, meta('description'));
    assert.equal(find('WebApplication').image, meta('og:image'));
});
