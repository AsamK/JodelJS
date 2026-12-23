import type { IntlShape } from 'react-intl';
import { createIntl } from 'react-intl';

type Messages = Record<string, string>;

async function loadMessages(language: string): Promise<Messages> {
    switch (language) {
        case 'de':
            return (await import('../translations/de')).default;
        default:
            // The english messages are included in the code
            return {};
    }
}

export async function loadIntl(locale: string): Promise<IntlShape> {
    const messages = await loadMessages(locale.substring(0, 2)).catch((): Messages => ({}));
    return createIntl({ locale, messages });
}
