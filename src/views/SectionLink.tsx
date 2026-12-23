import classnames from 'classnames';

import type { SectionEnum } from '../enums/Section';
import { switchPostSection } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectedSectionSelector } from '../redux/selectors/view';

import { PlainButton } from './PlainButton';
import { SectionName } from './SectionName';

interface ISectionLinkProps {
    section: SectionEnum;
}

export const SectionLink = ({ section }: ISectionLinkProps) => {
    const dispatch = useAppDispatch();
    const active = section === useAppSelector(selectedSectionSelector);
    return (
        <PlainButton
            aria-current={active}
            className={classnames('sectionLink', section.toLowerCase(), { active })}
            onClick={() => dispatch(switchPostSection(section))}
        >
            <SectionName section={section} />
        </PlainButton>
    );
};
