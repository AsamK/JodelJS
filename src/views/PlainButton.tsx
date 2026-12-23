import classnames from 'classnames';
import type { ComponentProps } from 'react';

import './PlainButton.scss';

/** A button without the default look of the browser */
export const PlainButton = ({ className, ...props }: ComponentProps<'button'>) => (
    <button type="button" {...props} className={classnames('plain-button', className)} />
);
