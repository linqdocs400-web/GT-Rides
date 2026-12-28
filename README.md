# GoTogetherRides

Daily car and bike pooling for Hyderabad. People going the same way at the same time share the ride and split the running cost.

This repo has the website, a browser-based app prototype, and a native React Native app.

| | Live link |
|---|---|
| Website | https://gotogetherrides-web.vercel.app |
| Browser app (open on a phone) | https://gotogetherrides-app.vercel.app |

For either app prototype, use any 10 digit number starting with 6 to 9 and the code `1234`. No real message is sent.

![Website](docs/website.jpg)

<p>
  <img src="docs/app-home.jpg" width="260" alt="App home screen with pickup, drop and timings">
  <img src="docs/app-matches.jpg" width="260" alt="List of matching rides with price and match score">
</p>

## What you can try

- Set a daily commute or plan a single ride
- See people on the same road, with a match score and price
- Filter by car, bike or women only
- Offer a ride and fill empty seats
- See the SOS and safety screens

## How the price works

```
cost per km = (fuel price / mileage) + maintenance per km
trip cost   = distance x cost per km
your share  = trip cost / people in the vehicle, for the part you travel
```

Example: 6.2 km at ₹9 per km is about ₹56 alone, or ₹14 each in a car with 4 people. The rates in the code are samples until the final numbers are decided.

## How matching works

Every ride gets a score out of 100.

| Factor | Points |
|---|---|
| Same road | 30 |
| Pickup distance | 15 |
| Drop distance | 15 |
| Departure time | 15 |
| Driver detour | 10 |
| Vehicle, preferences and trust | 5 each |

## What is not real yet

This is a prototype. Sign in codes, ID checks, payments, calls, SOS alerts and the other people are all simulated. Data stays on the user's own device, and there is no server connected.

## Folders

| Folder | What is inside |
|---|---|
| `website` | The website |
| `app` | The browser app, runs in any phone browser |
| `android` | Wrapper that turns the app into an Android APK |
| `native` | Expo React Native app for iOS and Android |
| `tests` | Tests for matching, price and booking rules |

`engine.js` holds all the ride rules with no screen code, so it can move to a backend as it is.

## Run it

Needs [Node.js](https://nodejs.org) 22 or newer.

```
npm run website    # http://localhost:8080
npm run app        # http://localhost:8081
npm test
```

## Run the React Native app

Needs Node.js 22 or newer and [Expo Go](https://expo.dev/go) on a phone.

```
cd native
npm start
```

Scan the QR code from Expo Go. With Android Studio or Xcode installed, use `npm run android` or `npm run ios` instead. The app uses the existing ride engine and Hyderabad route fixtures. Profiles, ride requests and offers are demo data stored locally; there is no live ride service.

## Build the Android app

Needs JDK 21 and the Android SDK.

```
cd android
npm install
npm run sync
cd android
./gradlew assembleDebug
```

## Credits

Map data © OpenStreetMap contributors (ODbL). Built with three.js (MIT) and MapLibre GL JS (BSD 3-Clause).
