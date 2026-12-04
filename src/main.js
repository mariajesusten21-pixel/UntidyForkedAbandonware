import { DictionaryApiError, fetchWord } from "./api.js";
import {
    setSearchBusy,
    showEmpty,
    showError,
    showLoading,
    showResults,
} from "./dom.js";

const form = document.querySelector("#search-form");
const input = document.querySelector("#word-input");
let latestSearchId = 0;

async function searchForWord(rawWord) {
    const word = rawWord.trim();
    if (!word) {
        input.focus();
        return;
    }

    const searchId = ++latestSearchId;
    input.value = word;
    setSearchBusy(true);
    showLoading(word);

    try {
        const entries = await fetchWord(word);
        if (searchId !== latestSearchId) return;
        if (entries.length === 0) {
            showEmpty(word);
            return;
        }
        showResults(entries, word);
    } catch (error) {
        if (searchId !== latestSearchId) return;
        if (error instanceof DictionaryApiError && error.status === 404) {
            showEmpty(word);
        } else {
            const friendlyMessage = error instanceof Error
                ? error.message
                : "An unexpected error occurred. Please try again.";
            showError(friendlyMessage);
        }
    } finally {
        if (searchId === latestSearchId) {
            setSearchBusy(false);
        }
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    searchForWord(input.value);
});

document.querySelectorAll("[data-word]").forEach((button) => {
    button.addEventListener("click", () => {
        const word = button.dataset.word;
        input.value = word;
        searchForWord(word);
    });
});
