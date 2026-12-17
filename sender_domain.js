'use strict';

// Extracts the sender domain that goes into the feed record from the Postfix
// `sender` attribute (the envelope sender, MAIL FROM).
//
// The local part may be a quoted string that itself contains '@', e.g.
// "a@b"@example.org, and may contain backslash escapes, so the separating '@'
// is the first one outside quotes and not escaped. Returns '' for the null or
// a missing sender and whenever the part after the separator is not a valid
// domain name.

const LABEL = /^[A-Za-z0-9_](?:[A-Za-z0-9_-]{0,61}[A-Za-z0-9_])?$/;

function is_valid_domain(domain) {
    // A single trailing dot marks a fully qualified name
    if (domain.endsWith('.')) domain = domain.slice(0, -1);
    if (domain.length === 0 || domain.length > 253) return false;
    return domain.split('.').every((label) => LABEL.test(label));
}

function sender_domain(sender) {
    if (typeof sender !== 'string') return '';
    var in_quotes = false;
    for (var i = 0; i < sender.length; i++) {
        var ch = sender[i];
        if (ch === '\\') {
            // Escaped character; a trailing backslash escapes nothing
            if (++i >= sender.length) return '';
        }
        else if (ch === '"') {
            in_quotes = !in_quotes;
        }
        else if (ch === '@' && !in_quotes) {
            var domain = sender.slice(i + 1);
            return is_valid_domain(domain) ? domain : '';
        }
    }
    return '';
}

module.exports = { sender_domain };
