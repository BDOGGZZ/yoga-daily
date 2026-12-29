# Yoga Daily

A free yoga app with an animated guide. Pick a routine, follow the timer for a few minutes and keep your streak. No sign up needed.

**Open it:** https://bdoggzz.github.io/yoga-daily/

**Android download:** [yoga-daily.apk](https://github.com/BDOGGZZ/yoga-daily/releases/latest/download/yoga-daily.apk)

## What is inside

* 73 routines in eight sets: Grounding, Bedtime, Wake up, Anxiety relief, Calmness, Energy, Chair yoga and For athletes
* Eight breathing exercises and eight quiet sits, each for as long as you want
* Seven plans that run from 5 to 21 days, one routine a day
* Make me one: a new routine from how long you have, what you need and where you are
* 62 poses, your own routines, favorites, and rain, waves or a hum in the background

## How it is made

Plain HTML, CSS and JavaScript with no build step. `js/poses.js` describes each pose by joint positions, `js/figure.js` draws the guide and animates her between poses, `js/paths.js` holds the routines, `js/more.js` the breathing, sits, plans and routine maker, `js/player.js` runs a routine, and `js/store.js` keeps progress and the optional Google account.

To run it on a computer: `python3 -m http.server`, then open the address it prints.

## Accounts

Progress is saved on the device. Signing in with Google also saves it to the person's private record in the Religion Daily Firebase project, under a `yoga` field.

## Android app

`.github/workflows/android.yml` builds and signs the app and puts it on the Releases page. The signing key is stored in this repository's Actions secrets.

Fonts: Gabarito and Figtree, both under the SIL Open Font License.
