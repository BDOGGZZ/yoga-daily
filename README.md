# Yoga Daily

A free yoga app with an animated guide. Pick a routine, follow the timer for a few minutes and keep your streak. No sign up needed.

**Open it:** https://bdoggzz.github.io/yoga-daily/

**Android download:** [yoga-daily.apk](https://github.com/BDOGGZZ/yoga-daily/releases/latest/download/yoga-daily.apk)

## What is inside

Grounding, Bedtime, Wake up, Anxiety relief, Calmness and Energy. Each one has ten routines, from about 3 to 12 minutes, and all of them are open from the start. You can also build your own from the 45 poses, keep favorites, and play rain, waves or a hum in the background.

## How it is made

Plain HTML, CSS and JavaScript with no build step. `js/poses.js` describes each pose by joint positions, `js/figure.js` draws the guide and animates her between poses, `js/paths.js` holds the routines, `js/player.js` runs a routine, and `js/store.js` keeps progress and the optional Google account.

To run it on a computer: `python3 -m http.server`, then open the address it prints.

## Accounts

Progress is saved on the device. Signing in with Google also saves it to the person's private record in the Religion Daily Firebase project, under a `yoga` field.

## Android app

`.github/workflows/android.yml` builds and signs the app and puts it on the Releases page. The signing key is stored in this repository's Actions secrets.

Fonts: Gabarito and Figtree, both under the SIL Open Font License.
