# Weather Oracle

A parchment-and-ink weather web app.

Forecast data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0; free for non-commercial use). Font: IM Fell English (see fonts/LICENSE.txt).

## Storm alerts
Tap "Set up storm alerts" in the Home Screen app, copy the code, and save it as the repository secret `PUSH_CONFIG` (Settings, Secrets and variables, Actions). The "Weather alerts" action then checks hourly for National Weather Service warnings and, from 4 PM, for a 10°F or greater change in tomorrow's high. Set up again after changing towns.
