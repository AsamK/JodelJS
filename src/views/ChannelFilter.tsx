import { useIntl } from 'react-intl';

interface IChannelFilterProps {
    value: string;
    onChange: (value: string) => void;
}

export const ChannelFilter = ({ value, onChange }: IChannelFilterProps) => {
    const intl = useIntl();
    return (
        <input
            type="text"
            placeholder={intl.formatMessage({
                defaultMessage: 'Filter channels',
                id: 'channels.filter',
            })}
            value={value}
            onChange={e => onChange(e.target.value)}
        />
    );
};
