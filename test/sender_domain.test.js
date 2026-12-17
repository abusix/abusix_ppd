'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { sender_domain } = require('../sender_domain');

const CASES = [
    // Ordinary senders
    ['user@example.org', 'example.org'],
    ['user@mail.sub.example.org', 'mail.sub.example.org'],
    ['user+tag@example.org', 'example.org'],
    ['user@xn--bcher-kva.example', 'xn--bcher-kva.example'],
    ['user@example.org.', 'example.org.'],
    ['user@Example.ORG', 'Example.ORG'],
    // Quoted local parts that contain '@'
    ['"a@one.example"@two.example', 'two.example'],
    ['"a@one.example@three.example"@two.example', 'two.example'],
    ['"@one.example"@two.example', 'two.example'],
    ['"a b"@two.example', 'two.example'],
    ['""@two.example', 'two.example'],
    // Escapes inside and outside quotes
    ['"a\\"@one.example"@two.example', 'two.example'],
    ['"a\\\\"@two.example', 'two.example'],
    ['a\\@one.example@two.example', 'two.example'],
    // Null and missing senders
    ['', ''],
    ['<>', ''],
    [undefined, ''],
    [null, ''],
    [42, ''],
    // No domain, or not a valid one
    ['postmaster', ''],
    ['user@', ''],
    ['user@.', ''],
    ['user@example..org', ''],
    ['user@-example.org', ''],
    ['user@example-.org', ''],
    ['user@exa mple.org', ''],
    ['user@example.org>', ''],
    ['user@[192.0.2.1]', ''],
    ['user@one.example@two.example', ''],
    ['user@@example.org', ''],
    ['user@exa\u00e4mple.org', ''],
    ['user@example.org\u2028', ''],
    ['user@' + 'a'.repeat(64) + '.example', ''],
    ['user@' + 'a.'.repeat(127) + 'bc', ''],
    // Unbalanced quotes or a dangling escape
    ['"a@one.example@two.example', ''],
    ['"a@one.example"two.example', ''],
    ['user@example.org\\', ''],
    ['user\\', ''],
];

for (const [sender, expected] of CASES) {
    test(`sender_domain(${JSON.stringify(sender)}) is ${JSON.stringify(expected)}`, () => {
        assert.strictEqual(sender_domain(sender), expected);
    });
}

test('sender_domain accepts the longest valid domain', () => {
    const label = 'a'.repeat(63);
    const domain = [label, label, label, 'a'.repeat(61)].join('.');
    assert.strictEqual(domain.length, 253);
    assert.strictEqual(sender_domain('user@' + domain), domain);
    assert.strictEqual(sender_domain('user@' + domain + 'a'), '');
});
