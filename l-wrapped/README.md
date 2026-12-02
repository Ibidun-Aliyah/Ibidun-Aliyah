# L Wrapped

Your year in rejections, wrapped. LinkedIn shows the wins. This shows the rest.

Everything runs in the visitor's browser: no server, no tracking, and emails never leave the page.

## Put it on GitHub (about 5 minutes)

You only need the two files in **`upload-to-github/`**: `index.html` and `og.png`.

1. **Create the repo.** On GitHub, click **+ → New repository**. Name it exactly **`l-wrapped`**, set it to **Public**, and click **Create repository**.
2. **Upload the files.** On the new repo's page, click **uploading an existing file**. Drag in `index.html` and `og.png`, then click **Commit changes**.
3. **Switch on Pages.** Go to **Settings → Pages**. Under **Branch**, pick **`main`** and **`/ (root)`**, then click **Save**.
4. **Wait a minute or two,** then open **https://ibidun-aliyah.github.io/l-wrapped/**

That's it. Share links, L Party challenge links and the LinkedIn/X/WhatsApp link preview already point to that address.

### Updating it later
Upload the new `index.html` to the same repo (same **Add file → Upload files** button) and commit. The site updates in a minute or two.

### Hosting somewhere else, or a different repo name?
Open `index.html`, search for `ibidun-aliyah.github.io/l-wrapped/`, and replace all three matches with your new address.

## For editing the app
- `src/template.html` is the source. Run `python3 l-wrapped/src/build.py` to rebuild `index.html`, `l-wrapped.html` and the `upload-to-github/` folder.
- `LAUNCH` sets the countdown date and `CLUBS` the six L clubs.
- L Party links (`…#vs-Name-…`) carry only the numbers and personality, never emails.
- `v1/` is the first version, kept as a backup.
