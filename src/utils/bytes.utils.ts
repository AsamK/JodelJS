export function randomValueHex(byteCount: number): string {
    return toHex(crypto.getRandomValues(new Uint8Array(byteCount)).buffer);
}

export function toHex(a: ArrayBuffer): string {
    const byteArray = Array.from(new Uint8Array(a));
    return byteArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
