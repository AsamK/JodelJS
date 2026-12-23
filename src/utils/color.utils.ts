// Needed for normal sized text, see WCAG 2, success criterion 1.4.3
const MIN_CONTRAST = 4.5;
const MAX_LUMINANCE = 1.05 / MIN_CONTRAST - 0.05;
// Red, green and blue
const LUMINANCE_WEIGHTS = [0.2126, 0.7152, 0.0722];

function toLinear(channel: number): number {
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function fromLinear(channel: number): number {
    return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

/**
 * Darken a color just as much as needed, so that white text is readable on it
 *
 * @param color Six hexadecimal digits, without #
 */
export function getReadableBackground(color: string): string {
    if (!/^[0-9a-f]{6}$/i.test(color)) {
        return '#' + color;
    }
    const channels = [0, 2, 4].map(i => toLinear(parseInt(color.substring(i, i + 2), 16) / 255));
    const luminance = channels.reduce((sum, c, i) => sum + c * (LUMINANCE_WEIGHTS[i] ?? 0), 0);
    if (luminance <= MAX_LUMINANCE) {
        return '#' + color;
    }
    const factor = MAX_LUMINANCE / luminance;
    return (
        '#' +
        channels
            .map(channel => Math.floor(fromLinear(channel * factor) * 255))
            .map(channel => channel.toString(16).padStart(2, '0'))
            .join('')
    );
}
