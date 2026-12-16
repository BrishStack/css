/** CSS.escape (CSSOM §2.1.2) without a DOM, for every runtime. */
export function escapeClass(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const c = raw.charCodeAt(i);
    const ch = raw[i] as string;
    if (c === 0) out += '�';
    else if (
      (c >= 0x01 && c <= 0x1f) ||
      c === 0x7f ||
      (i === 0 && c >= 0x30 && c <= 0x39) ||
      (i === 1 && c >= 0x30 && c <= 0x39 && raw.charCodeAt(0) === 0x2d)
    )
      out += `\\${c.toString(16)} `;
    else if (i === 0 && c === 0x2d && raw.length === 1) out += '\\-';
    else if (c >= 0x80 || c === 0x2d || c === 0x5f || /[0-9A-Za-z]/.test(ch)) out += ch;
    else out += `\\${ch}`;
  }
  return out;
}
