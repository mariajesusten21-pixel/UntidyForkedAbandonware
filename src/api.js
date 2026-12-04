const API_BASE_URL = "https://api.dictionaryapi.dev/api/v2/entries/en";

export class DictionaryApiError extends Error {
    constructor(message, status = 0) {
        super(message);
        this.name = "DictionaryApiError";
        this.status = status;
    }
}

/**
 * Fetches the dictionary entries for one English word.
 * The raw entry array is returned so the UI can choose which fields to display.
 */
export async function fetchWord(word) {
    const normalizedWord = word.trim();
    if (!normalizedWord) {
        throw new DictionaryApiError("Enter a word to start exploring.");
    }

    const url = `${API_BASE_URL}/${encodeURIComponent(normalizedWord)}`;
    let response;

    try {
        response = await fetch(url, {
            headers: { Accept: "application/json" },
        });
    } catch {
        throw new DictionaryApiError(
            "We couldn't connect to the dictionary. Check your connection and try again."
        );
    }

    if (!response.ok) {
        let apiMessage = "";
        try {
            const errorBody = await response.json();
            apiMessage = [errorBody?.title, errorBody?.message]
                .filter((part) => typeof part === "string" && part.trim())
                .join(" ");
        } catch {
            // Some network errors return no JSON body; the status still identifies the failure.
        }

        if (response.status === 404) {
            throw new DictionaryApiError(
                apiMessage || `No dictionary entry was found for “${normalizedWord}”.`,
                404
            );
        }

        throw new DictionaryApiError(
            apiMessage || `The dictionary request failed (HTTP ${response.status}). Please try again.`,
            response.status
        );
    }

    let entries;
    try {
        entries = await response.json();
    } catch {
        throw new DictionaryApiError("The dictionary returned unreadable data. Please try again.");
    }

    if (!Array.isArray(entries)) {
        throw new DictionaryApiError("The dictionary returned an unexpected response. Please try again.");
    }

    return entries;
}
