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

1. `index.html` provides the search form, result area, and suggested-word buttons.
2. `src/main.js` initializes the page, listens for form and suggestion clicks, shows loading state, and routes success or errors to the display functions.
3. `src/api.js` builds the API URL, calls `fetch` with `async`/`await`, checks the HTTP response, parses JSON, and raises a clear error for network, API, or response-format failures.
4. `src/dom.js` filters and maps the API response into display-ready word, pronunciation, meaning, and definition data. It creates and updates DOM elements for loading, results, no-results, and error states.
5. API-provided text is added with `textContent` rather than interpreted as HTML.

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
