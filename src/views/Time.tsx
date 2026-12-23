import { useEffect, useState } from 'react';

import './Time.scss';

export interface ITimeProps {
    time: string;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function getAge(diff: number): { age: string; updateInterval: number } {
    if (diff >= DAY) {
        return { age: `${Math.trunc(diff / DAY)}d`, updateInterval: HOUR };
    } else if (diff >= HOUR) {
        return { age: `${Math.trunc(diff / HOUR)}h`, updateInterval: 15 * MINUTE };
    } else if (diff >= MINUTE) {
        return { age: `${Math.trunc(diff / MINUTE)}min`, updateInterval: 15 * SECOND };
    } else {
        return { age: `${Math.trunc(diff / SECOND)}s`, updateInterval: SECOND };
    }
}

export function Time({ time }: ITimeProps) {
    const [now, setNow] = useState(() => Date.now());
    // Future date shouldn't happen
    const { age, updateInterval } = getAge(Math.max(0, now - new Date(time).getTime()));

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), updateInterval);
        return () => clearInterval(timer);
    }, [updateInterval]);

    return (
        <time className="post-time" dateTime={time} title={time}>
            {age}
        </time>
    );
}
