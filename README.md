# Live Visitors (Vercel version)

## Push to GitHub
Create an empty private repository, then run in this folder:

    git init
    git add .
    git commit -m "First version"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/analytics.git
    git push -u origin main

## Deploy
1. In Vercel, import the repository. Framework preset: Other.
2. Add environment variables `DASH_KEY` (long password) and `SITE` (landing page origin, e.g. `https://yourdomain.com`; separate several with commas).
3. Add Upstash Redis from the project's Storage or Marketplace section and connect it.
4. Redeploy.

## Use
Add to your landing page:

    <script src="https://YOUR-PROJECT.vercel.app/t.js" defer></script>

The dashboard is at the project address. `/demo.html` is a test page.

## Notes
- Data expires automatically after 9 days; the date picker covers the previous 7.
- The online count refreshes every 10 seconds. A closed tab that fails to say goodbye drops off after 70 seconds.
- Each active visitor uses roughly 8 Redis commands a minute. Check this against your Upstash plan.
