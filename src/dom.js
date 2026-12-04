const searchButton = document.querySelector("#search-button");
const message = document.querySelector("#message");
const results = document.querySelector("#results");

function setMessage(text = "", type = "") {
    message.textContent = text;
    message.className = type ? `message message--${type}` : "message";
}

function makeStateCard(iconText, titleText, descriptionText, modifier = "") {
    const card = document.createElement("div");
    card.className = "state-card";

    const icon = document.createElement("div");
    icon.className = `state-icon${modifier ? ` state-icon--${modifier}` : ""}`;
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = iconText;

    const copy = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = titleText;
    const description = document.createElement("p");
    description.textContent = descriptionText;

    copy.append(title, description);
    card.append(icon, copy);
    return card;
}

function makeAudioButton(audioUrl, word) {
    const audio = document.createElement("audio");
    audio.src = audioUrl;
    audio.preload = "none";

    const button = document.createElement("button");
    button.className = "word-audio";
    button.type = "button";
    button.setAttribute("aria-label", `Play pronunciation of ${word}`);
    button.title = `Play pronunciation of ${word}`;
    button.innerHTML = `
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3.5 8v4h3l4 3.2V4.8L6.5 8h-3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M13 7.2a4 4 0 0 1 0 5.6m2.1-7.7a7 7 0 0 1 0 9.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
    `;
    button.addEventListener("click", async () => {
        try {
            audio.currentTime = 0;
            await audio.play();
        } catch {
            setMessage("Audio playback is unavailable for this pronunciation.", "error");
        }
    });
    audio.addEventListener("error", () => {
        setMessage("Audio playback is unavailable for this pronunciation.", "error");
    }, { once: true });

    const wrapper = document.createElement("span");
    wrapper.append(button, audio);
    audio.className = "visually-hidden";
    return wrapper;
}

function makeDefinitionList(definitions) {
    const list = document.createElement("ol");
    list.className = "definition-list";

    definitions.forEach((definition) => {
        const item = document.createElement("li");
        item.append(document.createTextNode(definition.definition));

        if (definition.example) {
            const example = document.createElement("span");
            example.className = "example";
            example.textContent = definition.example;
            item.append(example);
        }

        list.append(item);
    });

    return list;
}

function makeMeaningCard(meaning) {
    const card = document.createElement("article");
    card.className = "meaning-card";

    const partOfSpeech = document.createElement("p");
    partOfSpeech.className = "part-of-speech";
    partOfSpeech.textContent = meaning.partOfSpeech || "meaning";

    card.append(partOfSpeech, makeDefinitionList(meaning.definitions));
    return card;
}

function makeWordCard(entry) {
    const card = document.createElement("article");
    card.className = "word-result";

    const header = document.createElement("header");
    header.className = "word-result-header";

    const title = document.createElement("h3");
    title.className = "word-result-title";
    title.textContent = entry.word;
    header.append(title);

    if (entry.phonetic) {
        const phonetic = document.createElement("span");
        phonetic.className = "word-phonetic";
        phonetic.textContent = entry.phonetic;
        header.append(phonetic);
    }

    if (entry.audio) {
        header.append(makeAudioButton(entry.audio, entry.word));
    }

    card.append(header, ...entry.meanings.map(makeMeaningCard));
    return card;
}

export function setSearchBusy(isBusy) {
    searchButton.disabled = isBusy;
    searchButton.querySelector("span").textContent = isBusy ? "Searching…" : "Explore word";
    results.setAttribute("aria-busy", String(isBusy));
}

export function showLoading(word) {
    setMessage(`Looking up “${word}”…`, "loading");
    results.replaceChildren();

    const loading = document.createElement("div");
    loading.className = "loading-state";
    loading.setAttribute("role", "status");
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = "Finding the right words for you…";
    loading.append(spinner, text);
    results.append(loading);
}

export function showEmpty(word) {
    setMessage(`No results found for “${word}”.`, "empty");
    results.replaceChildren(
        makeStateCard("?", "We couldn’t find that word", "Check the spelling or try another English word.")
    );
}

export function showError(errorMessage) {
    setMessage("The search couldn’t be completed.", "error");
    results.replaceChildren(
        makeStateCard("!", "Something went wrong", errorMessage, "error")
    );
}

export function showResults(entries, searchedWord) {
    const usableEntries = entries
        .map((entry) => {
            const phonetics = Array.isArray(entry.phonetics) ? entry.phonetics : [];
            const meanings = (Array.isArray(entry.meanings) ? entry.meanings : [])
                .filter((meaning) => meaning && typeof meaning === "object")
                .map((meaning) => {
                    const definitions = (Array.isArray(meaning.definitions) ? meaning.definitions : [])
                        .filter((definition) => typeof definition?.definition === "string" && definition.definition.trim())
                        .map((definition) => ({
                            definition: definition.definition.trim(),
                            example: typeof definition.example === "string" ? definition.example.trim() : "",
                        }));

                    return {
                        partOfSpeech: meaning.partOfSpeech,
                        definitions,
                    };
                })
                .filter((meaning) => meaning.definitions.length > 0);

            const phonetic = typeof entry.phonetic === "string" && entry.phonetic.trim()
                ? entry.phonetic.trim()
                : phonetics
                    .filter((item) => typeof item.text === "string" && item.text.trim())
                    .map((item) => item.text.trim())[0] || "";
            const audio = phonetics
                .filter((item) => typeof item.audio === "string" && item.audio.trim())
                .map((item) => item.audio.trim())[0] || "";

            return {
                word: typeof entry.word === "string" && entry.word.trim() ? entry.word.trim() : searchedWord,
                phonetic,
                audio,
                meanings,
            };
        })
        .filter((entry) => entry.meanings.length > 0);

    if (usableEntries.length === 0) {
        showEmpty(searchedWord);
        return;
    }

    const definitionCount = usableEntries
        .map((entry) => entry.meanings.map((meaning) => meaning.definitions.length))
        .flat()
        .reduce((total, count) => total + count, 0);

    setMessage(
        `Found ${definitionCount} ${definitionCount === 1 ? "definition" : "definitions"} for “${searchedWord}”.`,
        "success"
    );
    results.replaceChildren(...usableEntries.map(makeWordCard));
}

