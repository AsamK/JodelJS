/** The error response is either json with an error property or plain text */
async function getErrorDescription(res: Response): Promise<string | undefined> {
    // The body can only be read once
    const body = await res.text().catch(() => '');
    try {
        return (JSON.parse(body) as { error?: string } | null)?.error;
    } catch (e) {
        return body || undefined;
    }
}

/** The server answered a request with an error status */
export class ApiError extends Error {
    public constructor(
        public readonly status: number,
        statusText: string,
        public readonly description?: string,
    ) {
        super(statusText);
        this.name = 'ApiError';
    }

    public static async fromResponse(res: Response): Promise<ApiError> {
        return new ApiError(res.status, res.statusText, await getErrorDescription(res));
    }
}
