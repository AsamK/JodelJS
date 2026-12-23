import classnames from 'classnames';
import { FormattedMessage } from 'react-intl';

import { switchPostSection } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectedSectionSelector } from '../redux/selectors/view';

import { PlainButton } from './PlainButton';

interface ISectionLinkProps {
    section: string;
}

export const SectionLink = ({ section }: ISectionLinkProps) => {
    const dispatch = useAppDispatch();
    const active = section === useAppSelector(selectedSectionSelector);
    let name;
    switch (section) {
        case 'location':
            name = <FormattedMessage id="near_posts" defaultMessage="Near" />;
            break;
        case 'mine':
            name = <FormattedMessage id="my_posts" defaultMessage="My jodels" />;
            break;
        case 'mineReplies':
            name = <FormattedMessage id="my_answers" defaultMessage="My answers" />;
            break;
        case 'mineVotes':
            name = <FormattedMessage id="my_votes" defaultMessage="My votes" />;
            break;
        case 'minePinned':
            name = <FormattedMessage id="my_pins" defaultMessage="My pins" />;
            break;
    }
    return (
        <PlainButton
            aria-current={active}
            className={classnames('sectionLink', section.toLowerCase(), { active })}
            onClick={() => dispatch(switchPostSection(section))}
        >
            {name}
        </PlainButton>
    );
};
