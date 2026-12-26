# Updating the site

- **Text on the page:** `index.html`
- **Trace, research, projects, certificates, writing, books:** `js/content.js`
- **Colours:** the first two blocks of `css/style.css` (light, then dark)
- **Pareto chart beside Ricerca:** `pareto()` in `js/main.js`. Its positions are illustrative; replace them when you have benchmark numbers.
- **Words on the line between sections:** `data-line="..."` in `index.html`

## Add a moment
1. Make a folder in `images/moments` named after it, for example `Pitchathon_Aug_2026`, and put the photos inside.
2. Run `python3 update-moments.py`.

The folder name becomes the title on the first screen. A month and year in the name become the date.
A single photo can go straight in `images/moments` if its name says what it is, for example `Matriculation_2021.jpg`.

The script puts small copies without location data in `images/slides`; commit those. `images/moments` stays on your computer (see `.gitignore`), so keep a backup of it.
It also lists the photos it left out. To show those in `port`, move each into a folder named after its event.

Computers show up to three photos of an event together for 3 seconds. Phones show them one by one, 1 second each, with 3 seconds before the next event. Both times are in `js/main.js` (`QUICK` and `SLOW`).

## Preview
Open `index.html` in a browser. No server is needed.
