// > client.ts is the phone line. Every request goes through it

// Thrown when the API answers 401, so the app can tell "not logged in"
export class UnauthorizedError extends Error {
    readonly status = 401; // keeps the HTTP code attached to the instance
    constructor(message="Unauthorized") { // no arguments defaults the error message to "Unauthorized"
        super(message);
        this.name = "UnauthorizedError";
    }
}

// Read one cookie's value by name from document.cookie or return undefined if it isn't set. Used to find Spring's XSRF-TOKEN cookie
const readCookie = (name: string): string | undefined => {
    const row = document.cookie
        .split(';') // get list of cookies
        .map((part) => part.trim()) // clean up white spaces
        .find((part) => part.startsWith(`${name}=`)); // for each <key>=<value>...

    return row ? decodeURIComponent(row.slice(name.length + 1)) : undefined; // return the value part (after the =)
};

// Shared core for every request: builds the URL, sends it, and turns error statuses into Exceptions. ApiGet/ApiPost/* all call this for setup
async function request<T>(path: string, init: RequestInit={}): Promise<T> {
    const response = await fetch('/api' + path, init);

    if(response.status === 401) {
        throw new UnauthorizedError();
    }
    if(!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }
    if(response.status === 204) {
        return undefined as T;
    }

    return (await response.json()) as T;
}

const buildCsrfHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {};

    // Attach Spring's CSRF token (XSRF-TOKEN, but same thing, C=Cross=X)
    const xsrfToken = readCookie('XSRF-TOKEN');
    if (xsrfToken) {
        headers['X-XSRF-TOKEN'] = xsrfToken;
    }

    return headers;
}


// GET request. Takes an optional abort signal so pages can cancel it.
export function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
    return request<T>(path, {signal});
}

// POST request. Without the token header, Spring answers 403.
export function apiPost<T>(path: string, body?: unknown): Promise<T> {
    const headers = buildCsrfHeaders();

    // Sends JSON if a body is given
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    return request<T>(path, {
        method: "POST",
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    })
}

// PUT request.
export function apiPut<T>(path: string, body?: unknown): Promise<T> {
    const headers = buildCsrfHeaders();

    // Sends JSON if a body is given
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    return request<T>(path, {
        method: "PUT",
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    })
}

// PATCH request.
export function apiPatch<T>(path: string, body?: unknown): Promise<T> {
    const headers = buildCsrfHeaders();

    // Sends JSON if a body is given
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    return request<T>(path, {
        method: "PATCH",
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    })
}

// DELETE request.
export function apiDelete<T>(path: string): Promise<T> {
    const headers = buildCsrfHeaders();

    return request<T>(path, {
        method: "DELETE",
        headers,
    })
}

