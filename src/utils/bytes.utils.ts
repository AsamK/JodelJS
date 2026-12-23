export function randomValueHex(byteCount: number): string {
    return crypto.getRandomValues(new Uint8Array(byteCount)).toHex();
}
