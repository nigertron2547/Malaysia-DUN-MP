# Suara Rakyat

A warm, responsive React Native app (Expo) for exploring the supplied Malaysian parliamentary and state assembly workbooks.

The web interface styles live in [App.css](./App.css), separate from the React Native view and interaction code in `App.js`.

## Start the web app

```sh
npm install
npm run web
```

Expo will print a local URL to open in your browser. You can also run `npm start` to use the Expo device options.

Run `npm run format` to format the app source and project configuration with Prettier.

## App sections

- **Parliament** — member directory and Cabinet view from _Dewan Rakyat Ke-15 (19 Dis 2022 - Kini).xlsx_.
- **State assemblies** — searchable state assembly member directory, with state filters, from _Tempat Duduk DUN Malaysia.xlsx_.
- **Language switch** — use the `BM` / `EN` button in the header to change the interface and Parliament/Cabinet role labels between Bahasa Melayu and English. Names and other workbook-provided values remain as supplied.

Workbook records are bundled as JSON under `data/` so the app can load them on web and mobile. The app reflects the supplied workbook contents; it does not fetch live updates.
