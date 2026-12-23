import Settings from '../app/settings';
import type { Color } from '../enums/Color';
import { getReadableBackground } from '../utils/color.utils';

export interface IColorPickerProps {
    color?: Color;
    onChange: (color: Color) => void;
}

export default function ColorPicker({ color, onChange }: IColorPickerProps) {
    const colorNodes = Settings.POST_COLORS.map(c => {
        return (
            <label key={c} style={{ backgroundColor: getReadableBackground(c) }}>
                <input type="radio" value={c} checked={c === color} onChange={() => onChange(c)} />#
                {c}
            </label>
        );
    });
    return <div className="colorPicker">{colorNodes}</div>;
}
