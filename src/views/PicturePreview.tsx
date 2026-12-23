import { useCallback } from 'react';

interface IPicturePreviewProps {
    picture: File;
}

export function PicturePreview({ picture }: IPicturePreviewProps) {
    const imageRef = useCallback(
        (element: HTMLImageElement) => {
            const url = URL.createObjectURL(picture);
            element.src = url;
            // The browser keeps the picture in memory until then
            return () => URL.revokeObjectURL(url);
        },
        [picture],
    );
    return <img ref={imageRef} alt={picture.name} />;
}
