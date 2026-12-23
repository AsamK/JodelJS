/** Make a picture smaller, if it's wider than allowed. Fails, if the browser can't decode it. */
export async function resizePicture(picture: Blob, maxWidth: number): Promise<Blob> {
    const bitmap = await createImageBitmap(picture);
    try {
        if (bitmap.width <= maxWidth) {
            return picture;
        }

        const height = Math.max(1, Math.round((bitmap.height / bitmap.width) * maxWidth));
        const canvas = new OffscreenCanvas(maxWidth, height);
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Failed to get canvas context');
        }
        context.drawImage(bitmap, 0, 0, maxWidth, height);
        return await canvas.convertToBlob({ quality: 0.9, type: 'image/jpeg' });
    } finally {
        bitmap.close();
    }
}

export function toBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = () => {
            const dataUrl = fileReader.result as string;
            resolve(dataUrl.substring(dataUrl.indexOf(',') + 1));
        };
        fileReader.onerror = () => reject(fileReader.error ?? new Error('Failed to read file'));
        fileReader.readAsDataURL(blob);
    });
}
