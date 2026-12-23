import type { PropsWithChildren } from 'react';
import { Component } from 'react';
import { FormattedMessage } from 'react-intl';

import './ErrorBoundary.scss';

interface IErrorBoundaryProps extends PropsWithChildren {
    /** Try to show the children again, when this changes */
    resetKey?: unknown;
}

interface IErrorBoundaryState {
    hasError: boolean;
}

/**
 * Shows a message instead of the children, if they can't be rendered.
 * This also happens, if the code of a lazy component can't be loaded.
 */
export class ErrorBoundary extends Component<IErrorBoundaryProps, IErrorBoundaryState> {
    public override state: IErrorBoundaryState = { hasError: false };

    public static getDerivedStateFromError(): IErrorBoundaryState {
        return { hasError: true };
    }

    public override componentDidUpdate(previousProps: IErrorBoundaryProps): void {
        if (this.state.hasError && previousProps.resetKey !== this.props.resetKey) {
            this.setState({ hasError: false });
        }
    }

    public override render() {
        if (!this.state.hasError) {
            return this.props.children;
        }
        return (
            <main className="error-boundary" role="alert">
                <p>
                    <FormattedMessage
                        id="error.unexpected"
                        defaultMessage="Something went wrong. Reload the app to try again."
                    />
                </p>
                <button type="button" onClick={() => window.location.reload()}>
                    <FormattedMessage id="reload" defaultMessage="Reload" />
                </button>
            </main>
        );
    }
}
