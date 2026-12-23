import NProgress from 'nprogress';
import { useEffect } from 'react';
import 'nprogress/nprogress.css';
import { connect } from 'react-redux';

import type { IJodelAppStore } from '../redux/reducers';
import { isSelectedSectionFetchingSelector } from '../redux/selectors/posts';

interface IProgressProps {
    isFetching: boolean;
}

function Progress({ isFetching }: IProgressProps): null {
    useEffect(() => {
        if (!isFetching) {
            return undefined;
        }
        const timer = setTimeout(() => NProgress.start(), 150);
        return () => {
            clearTimeout(timer);
            if (NProgress.isStarted()) {
                NProgress.done();
            }
        };
    }, [isFetching]);

    return null;
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        isFetching: isSelectedSectionFetchingSelector(state),
    };
};

export default connect(mapStateToProps)(Progress);
