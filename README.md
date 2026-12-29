# Plateful

A free calorie and weight tracker made for beginners. It runs in the browser, works offline and needs no account.

**Open it:** https://qirnia.github.io/plateful/

## What it does

- Sets a daily calorie target from a few simple questions
- Searches 5,278 foods from USDA FoodData Central, with real portion sizes or exact grams
- Charts your weight and tells you whether to eat less, eat more or change nothing
- Has a short tour, a guide to everyday food and hand-sized portion tips
- Optional AI: meal photos, label scanning and a coach, using your own Google Gemini key (free, with limits) or Claude key (paid)
- Exports your whole diary to an Excel file (daily totals, food log and weight)
- Saves and restores a backup of your diary

## Put it on an iPhone

1. Open the link in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open Plateful from its new icon and set up your plan there. The icon keeps its own diary, separate from Safari.

## Your data

Your diary is stored only on your device. There is no online copy, so nobody can recover it for you. Save a backup from Settings every couple of weeks.

## Optional AI

AI is off until you add an API key in Settings. The key is kept in your browser's storage on your device, is sent only to the AI you chose, and is left out of backups.

- **Google Gemini:** free up to a daily limit. Google may use what you send to improve its products, and people may review it, so the app leaves out your weight, height, age and past days.
- **Claude:** billed by Anthropic to your key. Photos, questions, your goal, and recent food and weight are sent.

Never put a key in this repository.

## Where the numbers come from

- **Foods marked USDA:** [USDA FoodData Central](https://fdc.nal.usda.gov/), survey foods, October 2024 release.
- **Foods marked "our estimate":** 15 dishes listed in `foods.js`. These are rough guides.
- **Daily target:** the Mifflin-St Jeor formula with an activity level.

Plateful gives general guidance, not medical advice. Talk to a doctor or dietitian if you are pregnant, have a health condition, or if food is causing you stress.

## Files

Plain HTML, CSS and JavaScript with no build step. `app.js` is the app, `usda.json` the food data, `xlsx.js` the Excel export, `sw.js` the offline support, `gem.js` the Gemini connection, `photo.js` photo shrinking, `ai.js` the Claude connection (built from `tools/ai`, bundling the Apache-2.0 Anthropic SDK, license in `tools/ai/SDK-LICENSE`), and `tools/` holds the scripts that made the food data.
