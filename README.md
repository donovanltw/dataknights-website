# DataKnights website

One-page site for https://dataknights.my, hosted on Cloudflare Workers (static assets).

- `public/` the site (index.html, images)
- `public/ai-team.html` landing page for the "Your IT AI team" ad (https://dataknights.my/ai-team)
- `src/worker.js` serves the site and handles the Get started form (`POST /api/contact`), which emails the enquiry using Cloudflare Email Routing
- `wrangler.jsonc` Cloudflare config

Setup in Cloudflare: add dataknights.my, enable Email Routing, verify the destination inbox, and set the `TO_EMAIL` variable on the Worker to that inbox.
