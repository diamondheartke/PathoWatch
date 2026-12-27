# PathoWatch — offline prototype

A static, browser-based prototype for a community health surveillance project. It has an opening screen, an application selector, a hospital-management demonstration workspace, and a malaria forecaster dashboard.

## Run it

1. Extract the `PathoWatch` folder.
2. Double-click `index.html` to open it in a modern browser.
3. Choose **Forecaster** or **Hospital management**.
4. In Forecaster → **Data & methodology**, use **Choose CSV file** to load your `who_malaria_cases.csv`. The browser reads the selected file locally; it is not uploaded.

The app uses local JavaScript and canvas charts. Charts animate on entry and expose hover tooltips; cards and page sections use subtle motion, and navigation includes active-state feedback. Motion respects the browser “reduce motion” accessibility preference. It has no runtime CDN dependency, server, API or network data fetch. Internet links in Data & methodology are optional references only.

## Data distinctions

- The bundled Kenya historical series contains 25 annual observations (2000–2024) transcribed from the verified CSV output supplied during development. Load the full original CSV to replace it with the source file's Kenya rows.
- The historical series represents WHO-derived annual national estimates, including low/high uncertainty bounds. It is not weekly facility surveillance.
- County-level weekly reports are synthetic demonstration values. They are not actual Kenyan county statistics, patient reports, or confirmed outbreaks.
- The source CSV contains no male/female, age, or patient-level fields. Therefore demographic breakdowns are explicitly marked unavailable rather than fabricated.

## Prototype limitations and safety

- The hospital register is a localStorage demonstration only. It has no authentication, access controls, encryption, backups, audit trail, shared database or clinical validation. **Do not enter real patient data.**
- The anomaly rule compares the latest synthetic weekly value with the previous four weeks. It is an illustrative review signal, not an epidemiological forecast, diagnosis, or outbreak confirmation.
- County coverage and regional narratives are illustrative. Replace them only with verified, appropriately authorized surveillance data and document its source, definitions, reporting completeness and date range.
- This is a science-fair prototype, not a medical device or operational public-health system.

## Source

Our World in Data, “Estimated number of malaria cases,” using WHO Global Health Observatory data: https://ourworldindata.org/grapher/estimated-number-of-malaria-cases

WHO Global Health Observatory indicator: https://www.who.int/data/gho/data/indicators/indicator-details/GHO/estimated-number-of-malaria-cases
