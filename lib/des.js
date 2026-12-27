/**
 * Pure-JavaScript DES-ECB decryption (zero dependencies).
 *
 * Why: Node 24 / OpenSSL 3 no longer enables the legacy provider, so
 * crypto.createDecipheriv('des-ecb', ...) throws "unsupported" - which is
 * exactly what killed the download feature of many older JioSaavn API repos.
 * This file replaces it with a pure JS implementation validated against the
 * FIPS 81 test vector (key 133457799BBCDFF1, ct 85E813540F0AB405 ->
 * pt 0123456789ABCDEF) and against live JioSaavn payloads.
 *
 * Tables: standard FIPS 46-3 values (as documented on Wikipedia's
 * "DES supplementary material" page).
 */

const SBOXES = [
  [
    14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7,
    0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8,
    4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0,
    15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13
  ],
  [
    15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10,
    3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5,
    0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15,
    13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9
  ],
  [
    10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8,
    13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1,
    13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7,
    1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12
  ],
  [
    7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15,
    13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9,
    10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4,
    3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14
  ],
  [
    2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9,
    14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6,
    4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14,
    11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3
  ],
  [
    12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11,
    10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8,
    9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6,
    4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13
  ],
  [
    4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1,
    13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6,
    1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2,
    6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12
  ],
  [
    13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7,
    1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2,
    7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8,
    2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11
  ]
];
const IP = [57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7,56,48,40,32,24,16,8,0,58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6];
const FP = [39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25,32,0,40,8,48,16,56,24];
const E = [31,0,1,2,3,4,3,4,5,6,7,8,7,8,9,10,11,12,11,12,13,14,15,16,15,16,17,18,19,20,19,20,21,22,23,24,23,24,25,26,27,28,27,28,29,30,31,0];
const P = [15,6,19,20,28,11,27,16,0,14,22,25,4,17,30,9,1,7,23,13,31,26,2,8,18,12,29,5,21,10,3,24];
const PC1 = [56,48,40,32,24,16,8,0,57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,60,52,44,36,28,20,12,4,27,19,11,3];
const PC2 = [13,16,10,23,0,4,2,27,14,5,20,9,22,18,11,3,25,7,15,6,26,19,12,1,40,51,30,36,46,54,29,39,50,44,32,47,43,48,38,55,33,52,45,41,49,35,28,31];
const SHIFTS = [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];

function bitsOf(buf) {
  const bits = new Array(buf.length * 8);
  for (let i = 0; i < buf.length; i++) {
    for (let j = 0; j < 8; j++) bits[i * 8 + j] = (buf[i] >> (7 - j)) & 1;
  }
  return bits;
}

function makeSubKeys(keyBytes) {
  const bits = bitsOf(keyBytes);
  const pc1 = PC1.map((p) => bits[p]);
  let C = pc1.slice(0, 28);
  let D = pc1.slice(28);
  const keys = [];
  for (let round = 0; round < 16; round++) {
    const shift = SHIFTS[round];
    C = C.slice(shift).concat(C.slice(0, shift));
    D = D.slice(shift).concat(D.slice(0, shift));
    const merged = C.concat(D);
    keys.push(PC2.map((p) => merged[p]));
  }
  return keys;
}

function feistel(right, subKey) {
  const expanded = E.map((p) => right[p]);
  const xored = expanded.map((b, i) => b ^ subKey[i]);
  const sOut = [];
  for (let s = 0; s < 8; s++) {
    const c = xored.slice(s * 6, s * 6 + 6);
    const row = (c[0] << 1) | c[5];
    const col = (c[1] << 3) | (c[2] << 2) | (c[3] << 1) | c[4];
    const val = SBOXES[s][row * 16 + col];
    sOut.push((val >> 3) & 1, (val >> 2) & 1, (val >> 1) & 1, val & 1);
  }
  return P.map((p) => sOut[p]);
}

function decryptBlock(block, keys) {
  const bits = bitsOf(block);
  let left = IP.slice(0, 32).map((p) => bits[p]);
  let right = IP.slice(32).map((p) => bits[p]);
  for (let round = 0; round < 16; round++) {
    const f = feistel(right, keys[15 - round]); // decryption = reversed subkeys
    const newRight = left.map((b, i) => b ^ f[i]);
    left = right;
    right = newRight;
  }
  const combined = right.concat(left); // final swap
  const permuted = FP.map((p) => combined[p]); // final permutation
  const out = Buffer.alloc(8);
  for (let i = 0; i < 8; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | permuted[i * 8 + j];
    out[i] = b;
  }
  return out;
}

/**
 * Decrypt a base64 DES-ECB payload with the JioSaavn key.
 * Returns the text with PKCS#7 / NUL padding stripped.
 */
function decryptDES(base64, keyStr = '38346591') {
  const data = Buffer.from(base64, 'base64');
  if (data.length === 0 || data.length % 8 !== 0) throw new Error('DES input must be a non-empty multiple of 8 bytes');
  // latin1 so binary keys (e.g. the FIPS test vector) survive round-tripping
  const keys = makeSubKeys(Buffer.from(keyStr, 'latin1'));
  let out = Buffer.alloc(0);
  for (let off = 0; off < data.length; off += 8) {
    out = Buffer.concat([out, decryptBlock(data.subarray(off, off + 8), keys)]);
  }
  // Strip PKCS#7 padding when present (e.g. 0x04 04 04 04), else trailing NULs.
  const pad = out[out.length - 1];
  if (pad >= 1 && pad <= 7 && out.subarray(out.length - pad).every((b) => b === pad)) {
    out = out.subarray(0, out.length - pad);
  } else {
    out = Buffer.from(out.toString('binary').replace(/\x00+$/g, ''), 'binary');
  }
  return out.toString('latin1');
}

module.exports = { decryptDES };
