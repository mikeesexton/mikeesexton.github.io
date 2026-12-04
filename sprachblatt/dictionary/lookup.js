/** German–English dictionary search. The data is available under GPL-2.0-or-later. */
export const DICTIONARY_ENTRIES = 411972;
const SHARD_SIZE = 2048;
const recentShards = new Map();
const alternatives = /; (?![^{}]*\})(?![^\[\]]*\])(?![^()]*\))/;
const annotations = /\{[^{}]*\}|\[[^\[\]]*\]|<[^<>]*>|\([^()]*\)|(?<!\S)\/[^/]+\/(?!\S)/g;

const termKey = value => value.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[’‘]/g, "'").replace(/[‐‑]/g, '-')
    .normalize('NFKD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ')
    .replace(/^[\s.,!?;:„“”"…]+|[\s.,!?;:„“”"…]+$/g, '');

async function getShard(path) {
    if (recentShards.has(path)) {
        const cached = recentShards.get(path);
        recentShards.delete(path);
        recentShards.set(path, cached);
        return cached;
    }
    const request = fetch(new URL(path + '.gz', import.meta.url)).then(async response => {
        if (!response.ok) throw new Error('Der Wörterbucheintrag konnte nicht geladen werden.');
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes[0] !== 31 || bytes[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
        const body = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(body).json();
    }).catch(error => {
        recentShards.delete(path);
        throw error;
    });
    recentShards.set(path, request);
    if (recentShards.size > 34) recentShards.delete(recentShards.keys().next().value);
    return request;
}

function lowerBound(rows, key) {
    let first = 0, last = rows.length;
    while (first < last) {
        const middle = Math.floor((first + last) / 2);
        if (rows[middle][0] < key) first = middle + 1;
        else last = middle;
    }
    return first;
}

const grammarLabels = {
    m:'Substantiv · der', f:'Substantiv · die', n:'Substantiv · das', pl:'Plural · die',
    adj:'Adjektiv', adv:'Adverb', v:'Verb', vi:'intransitives Verb', vt:'transitives Verb',
    vr:'reflexives Verb', conj:'Konjunktion', prp:'Präposition', pron:'Pronomen', interj:'Interjektion',
    num:'Zahlwort', art:'Artikel', part:'Partikel', poss:'Possessivpronomen'
};

function describe(row, matched, germanHit) {
    const [german, meaning] = row;
    const choices = german.split(alternatives);
    const select = germanHit ? choices.find(value => {
        const candidate = termKey(value.replace(annotations, ''));
        return candidate === matched || candidate.replace(/^(der|die|das)\s+/, '') === matched;
    }) : undefined;
    const expression = select || choices[0];
    let tags = [...expression.matchAll(/\{([^{}]+)\}/g)].map(x => x[1]);
    if (!tags.length) {
        const sharedTag = german.match(/\{(adj|adv|v|vi|vt|vr|conj|prp|pron)\}/);
        if (sharedTag) tags.push(sharedTag[1]);
    }
    const labels = [...expression.matchAll(/\[([^\]]+)\]/g)].map(x => x[1]);
    let word = expression.replace(/\s*\{[^{}]*\}|\s*\[[^\[\]]*\]|\s*<[^<>]*>/g, '').trim();
    if (!word) word = expression;
    return {
        word,
        grammar: [...tags.map(x => grammarLabels[x] || x), ...labels].join(' · '),
        meaning,
        variants: choices.filter(s => s !== expression).join(' · ')
    };
}

/** Search prefixes and exact expressions in both directions; records retain source usage notes. */
export async function lookupDictionary(query, limit = 30) {
    const key = termKey(String(query || ''));
    const preferEnglish = /^to\s/.test(key);
    if (!key) return [];
    const keys = [...new Set([key, key.replace(/^(?:der|die|das|to)\s+/, '')])].filter(Boolean);
    const maximum = Math.max(1, Math.min(100, Math.trunc(Number(limit)) || 30));
    const groups = await Promise.all(keys.map(async search => {
        const bucket = /^[a-z]/.test(search) ? search[0] : 'other';
        const rows = await getShard('indexes/' + bucket + '.json');
        const results = [];
        for (let i = lowerBound(rows, search); i < rows.length && rows[i][0].startsWith(search); i++) {
            const [match, ids] = rows[i];
            for (const posting of (Array.isArray(ids) ? ids : [ids])) {
                results.push({id:Math.abs(posting)-1, de:posting > 0, match,
                    rank:(match === search ? 0 : match.startsWith(search + ' ') ? 4 : 8) + (preferEnglish === (posting < 0) ? 0 : 1)});
            }
            if (results.length >= Math.max(500, maximum*10)) break;
        }
        return results;
    }));
    const candidates = groups.flat().sort((a,b) => a.rank-b.rank || a.match.length-b.match.length || a.id-b.id);
    const seen = new Set(), selected = [];
    for (const candidate of candidates) {
        if (seen.has(candidate.id)) continue;
        seen.add(candidate.id);
        selected.push(candidate);
        if (selected.length >= Math.min(120, maximum * 4)) break;
    }
    const raw = String(query).trim().replace(/^(der|die|das)\s+/i, '');
    const enriched = await Promise.all(selected.map(async candidate => {
        const shard = await getShard('entries/' + Math.floor(candidate.id / SHARD_SIZE) + '.json');
        const item = describe(shard[candidate.id % SHARD_SIZE], candidate.match, candidate.de);
        const exactCase = candidate.de && item.word.split(' (')[0] === raw;
        return {item, rank:candidate.rank, exactCase};
    }));
    return enriched.sort((a,b) => a.rank-b.rank || Number(b.exactCase)-Number(a.exactCase))
        .slice(0, maximum).map(result => result.item);
}
