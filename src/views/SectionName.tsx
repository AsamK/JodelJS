import { FormattedMessage } from 'react-intl';

import type { Section } from '../enums/Section';
import { SectionEnum } from '../enums/Section';

interface ISectionNameProps {
    section: Section;
}

export const SectionName = ({ section }: ISectionNameProps) => {
    switch (section) {
        case SectionEnum.LOCATION:
            return <FormattedMessage id="near_posts" defaultMessage="Near" />;
        case SectionEnum.MINE:
            return <FormattedMessage id="my_posts" defaultMessage="My jodels" />;
        case SectionEnum.MINE_REPLIES:
            return <FormattedMessage id="my_answers" defaultMessage="My answers" />;
        case SectionEnum.MINE_VOTES:
            return <FormattedMessage id="my_votes" defaultMessage="My votes" />;
        case SectionEnum.MINE_PINNED:
            return <FormattedMessage id="my_pins" defaultMessage="My pins" />;
        default:
            return null;
    }
};
