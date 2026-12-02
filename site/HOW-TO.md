# My site: how to use it

## Your posting page ("Aliyah's desk")

Go to your site's address plus `/admin/` (for example `ibidun-aliyah.github.io/Ibidun-Aliyah/admin/`).
It isn't linked anywhere, Google is told not to list it, and it only works on devices you've connected.
Bookmark it.

**First time on a device:** follow the steps on the page to make a GitHub key (it only lets the page
edit this one repo), paste it in, and press Connect. Do this on your own phone and laptop only,
never on a shared computer. "Disconnect this device" removes the key.

**Writing a post:** New post → title, one-line summary, date, type, topics → write → Publish.
"Keep this hidden for now" saves it as a draft that only you can see.
Posting something from the past? Set the date to when it happened.

**Photos:** "Add cover photo" for the top of the post, or "Add photo here" to drop one into the text.
Big photos are shrunk automatically.

The public site updates about a minute after you press Publish.
Every post has a **Share on LinkedIn** button at the bottom.

## Topics

Topic pages (AI & ML, Robotics, Embedded & IoT, Industry, Community, For fun) live in
`site/src/lib/topics.ts`. Add a line there to create a new topic. It shows up on the site
and as a tick box on your posting page.

## Get on Google (free)

1. Go to https://search.google.com/search-console and add your site's address.
2. Choose "HTML tag", copy only the `content="..."` value into `googleVerification`
   in `site/src/site.config.ts`, wait a minute, then press Verify.
3. Under "Sitemaps", submit `sitemap-index.xml`.
4. Put your site link on LinkedIn, Instagram and your GitHub profile.

## Note

The repo is public, so hidden drafts don't appear on the website but can still be read on GitHub.
