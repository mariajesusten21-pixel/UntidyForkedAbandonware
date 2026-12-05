# English Fun – Vocabulary Explorer

English Fun is a responsive, browser-based English vocabulary lookup tool. Search for a word to see its pronunciation, parts of speech, definitions, and example sentences when the dictionary provides them. Pronunciation audio is available for entries that include an audio file.

The interface is built with HTML5, CSS3, and vanilla JavaScript (ES modules). It uses no frontend framework or package dependencies.

## API

The application requests word entries from the [Free Dictionary API](https://dictionaryapi.dev/):

```text
https://api.dictionaryapi.dev/api/v2/entries/en/{word}
```

The requested word is URL-encoded before it is added to the endpoint. The browser sends the request directly with `fetch`.

## Run the application

Serve the project directory with a local static web server. For example, with Python 3:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in a browser. The project can also be served on Replit with:

```bash
python3 -m http.server 5000 --bind 0.0.0.0
```

The search uses a public API, so an internet connection is needed. Opening `index.html` directly as a `file://` URL is not recommended because browsers restrict JavaScript modules in that mode.

## Test a word search

1. Start the static server and open the application.
2. Enter a word such as **beautiful**, **curious**, or **serendipity**, then select **Explore word** (or press Enter).
3. Wait for the loading message to finish. The result area will show pronunciation, definitions, and available example sentences.
4. Try a made-up spelling such as **wordxyzabc** to see the no-results state.
5. To test a connection error, temporarily disconnect from the internet and search again.
6. If an audio control appears, select it to hear the pronunciation.

## Data flow

### Search and API request

The search form and suggested-word buttons are defined in `index.html`. In `src/main.js`, submitting the form or clicking a button with a `data-word` value calls the same search handler. For a non-empty word, the handler disables the search button, marks the results area busy, and displays loading feedback before calling `fetchWord()` in `src/api.js`. A request ID ensures that a slower, earlier search cannot replace the results of a newer one.

The API module trims the word, URL-encodes it, and appends it to the English entries endpoint (`https://api.dictionaryapi.dev/api/v2/entries/en/{word}`). The browser sends the request with `fetch` and an `Accept: application/json` header. A network failure becomes a connection error. For a non-successful HTTP response, the module tries to read the API's `title` and `message`; a 404 is treated as no results, while other HTTP failures are shown as errors. For a successful response, it parses JSON and checks that the result is an array. Unreadable JSON and non-array responses become errors too.

### Normalize and render results

`src/main.js` sends a non-empty response array to `showResults()` in `src/dom.js`. That function uses `map()` to shape each entry into a word, pronunciation, optional audio URL, and meanings with definitions and examples. It uses `filter()` to discard meaning values that are not objects, definitions without a non-empty definition string, meanings with no usable definitions, and entries with no usable meanings. Definition and example strings are trimmed. If an entry has no usable word string, the searched word is used instead.

For pronunciation, the display code prefers a non-empty entry-level phonetic value, then uses the first non-empty phonetic text available. It uses the first non-empty audio URL from the phonetics when one is available; otherwise the corresponding text or audio control is omitted. Each usable entry becomes a word card, with meaning cards and definition lists beneath it. Example sentences appear when supplied.

The display module creates DOM elements for loading, results, no-results, and error states. It uses `replaceChildren()` to replace the current contents of the results area when a search state changes, so results are rendered dynamically rather than embedded in the HTML. An empty API array, a 404, or a response with no usable meanings shows the no-results state; network, other HTTP, and response-format failures show the error state. API-provided display text is inserted with `textContent` or text nodes, not interpreted as HTML.

## Project structure

```text
index.html
assets/
  style.css
src/
  api.js
  dom.js
  main.js
README.md
```
