import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pickLanguage } from '../../src/ui/i18n.js';
import { STRINGS } from '../../src/ui/strings.js';

test('a link picks the language, then the last choice, then the browser', () => {
    assert.equal(pickLanguage('?lang=hu', 'hr', ['ru']), 'hu');
    assert.equal(pickLanguage('', 'hr', ['ru']), 'hr');
    assert.equal(pickLanguage('', null, ['de-DE', 'sr-RS', 'en']), 'sr');
    assert.equal(pickLanguage('', null, ['de']), 'en');
});

test('unknown languages in a link or in storage are ignored', () => {
    assert.equal(pickLanguage('?lang=toString', 'xx', ['ru-RU']), 'ru');
});

for (const page of ['index.html', 'map.html'])
    test(`${page} shows the English strings before the script runs`, () => checkPage(page));

/** @param {string} page */
function checkPage(page) {
    const html = readFileSync(new URL(`../../${page}`, import.meta.url), 'utf8');
    const plain = (text) => text.replace(/\s+/g, ' ').trim();
    const texts = [...html.matchAll(/<[^>]*\sdata-i18n="(\w+)"[^>]*>([^<]*)</g)];
    const labels = [...html.matchAll(/(?:aria-label|alt)="([^"]*)"\s+data-i18n-\w+="(\w+)"/g)];
    assert.equal(texts.length + labels.length, html.match(/\sdata-i18n/g)?.length);
    for (const [, key, text] of texts) assert.equal(plain(text), plain(STRINGS.en[key]));
    for (const [, text, key] of labels) assert.equal(text, STRINGS.en[key]);
}

test('Serbian opens in the script the browser asks for', () => {
    for (const tag of ['sr', 'sr-RS', 'sr-Cyrl-ME'])
        assert.equal(pickLanguage('', null, [tag]), 'sr');
    for (const tag of ['sr-Latn-RS', 'sr-ME', 'sh'])
        assert.equal(pickLanguage('', null, [tag]), 'sr-Latn');
    assert.equal(pickLanguage('', null, ['bs-BA']), 'bs');
    assert.equal(pickLanguage('', null, ['cnr-ME']), 'cnr');
});

test('Serbian in Latin script keeps no Cyrillic letters', () => {
    const latin = STRINGS['sr-Latn'];
    assert.equal(latin.startWalking, 'Započni šetnju');
    assert.doesNotMatch(Object.values(latin).join(''), /\p{Script=Cyrillic}/u);
});

test('every place text is in the script of its own language and differs from English', () => {
    const { en } = STRINGS;
    const notes = Object.keys(en).filter((key) => key.endsWith('Note'));
    assert.ok(notes.length >= 6);
    for (const [language, strings] of Object.entries(STRINGS)) {
        const cyrillic = language === 'ru' || language === 'sr';
        for (const key of notes) {
            assert.equal(/\p{Script=Cyrillic}/u.test(strings[key]), cyrillic, `${language}.${key}`);
            if (language !== 'en') assert.notEqual(strings[key], en[key], `${language}.${key}`);
        }
    }
});
