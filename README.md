# Plateful

A free calorie and weight tracker made for beginners. It runs in the browser, works offline and needs no account.

**Open it:** https://qirnia.github.io/plateful/

## What it does

- Sets a daily calorie target from a few simple questions
- Searches 5,278 foods from USDA FoodData Central, with real portion sizes or exact grams
- Charts your weight and tells you whether to eat less, eat more or change nothing
- Has a short tour, a guide to everyday food and hand-sized portion tips
- Exports your whole diary to an Excel file (daily totals, food log and weight)
- Saves and restores a backup of your diary

## Put it on an iPhone

1. Open the link in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open Plateful from its new icon and set up your plan there. The icon keeps its own diary, separate from Safari.

## Your data

Your diary is stored only on your device. It is not uploaded anywhere, so nobody else can see it and nobody can recover it for you. Save a backup from Settings every couple of weeks.

## Where the numbers come from

- **Foods marked USDA:** [USDA FoodData Central](https://fdc.nal.usda.gov/), survey foods, October 2024 release.
- **Foods marked "our estimate":** 15 dishes listed in `foods.js`. These are rough guides.
- **Daily target:** the Mifflin-St Jeor formula with an activity level.

Plateful gives general guidance, not medical advice. Talk to a doctor or dietitian if you are pregnant, have a health condition, or if food is causing you stress.

## Files

Plain HTML, CSS and JavaScript with no build step. `app.js` is the app, `usda.json` the food data, `xlsx.js` the Excel export, `sw.js` the offline support, and `tools/` holds the scripts that made the food data.
