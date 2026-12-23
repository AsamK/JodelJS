import { useEffect, useState } from 'react';
import { FormattedNumber } from 'react-intl';

import './Time.scss';

export interface ITimeProps {
    time: string;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

interface IAge {
    value: number;
    unit: 'day' | 'hour' | 'minute' | 'second';
    updateInterval: number;
}

function getAge(diff: number): IAge {
    if (diff >= DAY) {
        return { value: Math.trunc(diff / DAY), unit: 'day', updateInterval: HOUR };
    } else if (diff >= HOUR) {
        return { value: Math.trunc(diff / HOUR), unit: 'hour', updateInterval: 15 * MINUTE };
    } else if (diff >= MINUTE) {
        return { value: Math.trunc(diff / MINUTE), unit: 'minute', updateInterval: 15 * SECOND };
    } else {
        return { value: Math.trunc(diff / SECOND), unit: 'second', updateInterval: SECOND };
    }
}

export function Time({ time }: ITimeProps) {
    const [now, setNow] = useState(() => Date.now());
    // Future date shouldn't happen
    const { value, unit, updateInterval } = getAge(Math.max(0, now - new Date(time).getTime()));

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), updateInterval);
        return () => clearInterval(timer);
    }, [updateInterval]);

    return (
        <time className="post-time" dateTime={time} title={time}>
            <FormattedNumber value={value} style="unit" unit={unit} unitDisplay="narrow" />
        </time>
    );
}
