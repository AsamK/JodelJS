import { useIntl } from 'react-intl';

interface IChannelFilterProps {
    value: string;
    onChange: (value: string) => void;
}

export const ChannelFilter = ({ value, onChange }: IChannelFilterProps) => {
    const intl = useIntl();
    const label = intl.formatMessage({
        defaultMessage: 'Filter channels',
        id: 'channels.filter',
    });
    return (
        <input
            type="text"
            aria-label={label}
            placeholder={label}
            value={value}
            onChange={e => onChange(e.target.value)}
        />
    );
};
