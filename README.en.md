# Chistiy Blesk

[Русский](README.md) · **English**

A one-page website for Chistiy Blesk, a car wash in Moscow. Visitors can watch the wash process, check opening hours, request a preferred date, or open the address in Yandex Maps. The website interface is in Russian.

The site uses HTML, CSS, and JavaScript. It runs without Node.js, package installation, or a build step.

## Features

- **Opening hours** — the site shows whether the car wash is open based on Moscow time. The current schedule is 08:00–22:00 every day.
- **Car wash video** — the repository includes a 32-second clip. The player starts muted when the video scrolls into view, pauses when it leaves view, and provides sound, seeking, and fullscreen controls.
- **Booking request** — the form collects a name, phone number, and preferred date. The Today and Tomorrow shortcuts follow the Moscow calendar, and past dates are unavailable.
- **Contact information** — visitors can call, send an email, or open the address in a map. Narrow screens have a quick-action bar for calling and booking.

## Run locally

Download the repository or run these commands in the VS Code terminal.

```bash
git clone https://github.com/Phantom234-rgb/Repozit-02.git
cd Repozit-02
```

Open `index.html` in a browser to preview the site. To test over HTTP, run a local server from the project directory. This option requires Python 3.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

On macOS and Linux, the equivalent is usually `python3 -m http.server 8000 --bind 127.0.0.1`. Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser. Press `Ctrl+C` to stop the server.

## Project structure

| Path | Purpose |
| --- | --- |
| [`index.html`](index.html) | Page markup, copy, contact information, booking form, and player controls |
| [`style.css`](style.css) | Styling, responsive layout, and video player styles |
| [`script.js`](script.js) | Moscow time, form validation and submission, and video playback |
| [`Imagis/`](Imagis/) | Images, icons, video, and video poster |
| [`Imagis/wash-film.mp4`](Imagis/wash-film.mp4) | Clip for the wash process section |
| [`Imagis/wash-film-poster.jpg`](Imagis/wash-film-poster.jpg) | Still image shown before playback starts |
| [`README.md`](README.md) | Russian documentation |

The site uses the directory name `Imagis` in its asset paths. If you rename it, update the references in HTML and CSS.

## Configure contacts and booking

1. Set the current phone number, public email, and address in [`index.html`](index.html). Check the visible contact details, `tel:` and `mailto:` links, and the map URL. The phone number in the submission error message is set separately in [`script.js`](script.js).
2. If the schedule changes, update the visible hours and the opening-hour checks in `refreshVisitDetails()` in [`script.js`](script.js).
3. Set the inbox for booking requests in the `ADMIN_EMAIL` constant in [`script.js`](script.js). The form sends the name, phone number, and date to [FormSubmit](https://formsubmit.co/documentation) via AJAX. Submission requires an internet connection, and the recipient address is confirmed through FormSubmit.
4. Submit a test request using sample data and check the selected inbox. A success message means the service accepted the request. The car wash administrator confirms the appointment time.

## Replace the video

1. Update [`Imagis/wash-film.mp4`](Imagis/wash-film.mp4) and [`Imagis/wash-film-poster.jpg`](Imagis/wash-film-poster.jpg). The current clip is 16:9 at 1280 × 720, with H.264 video and AAC audio.
2. If the filenames change, update the MP4 links and both poster references in [`index.html`](index.html). If you keep the filenames, update the `?v=` values in those links so browsers fetch the new files.
3. Check muted scroll autoplay, pause, seeking, sound, and fullscreen on wide and narrow screens.

The player draws video frames on a Canvas and uses the site's controls. The markup provides a standard HTML video player when JavaScript is disabled.

## Publish the site

Put `index.html`, `style.css`, `script.js`, and the `Imagis/` directory together on a static host.

For GitHub Pages, choose **Settings → Pages → Deploy from a branch**, then select `main` and `/(root)`. See the [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for details. Once the site is published, open the URL shown in Pages settings and check that the images and video load and the booking form accepts a test request.
