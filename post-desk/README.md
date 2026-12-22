# Post Desk

A private page for posting to Instagram, and the Facebook Page linked to it, through Meta's official API: add files, write a caption,
pick an account, mark each one Normal, Trial reel or Story, and press Post.

- `index.html` is the page (a claude.ai artifact). Files are kept as artifact assets and the queue in
  the artifact's database: `posts`, `accounts` and `workers`.
- Pressing Post fires the scheduled task "Post Desk publisher" with the ids to post. It claims each
  row, downloads its files, runs `publish.py` and writes back the link or the error.
- `publish.py` talks to Meta. The Meta token is a network secret on the cloud environment and is
  added by the proxy; it is never in the code, the page or the database.

A video over 32 MB is stored as several assets, listed in order in its `parts`; the publisher joins them
before posting. `size` is the full length in bytes.

Row status: `draft` -> `queued` -> `posting` -> `posted` or `failed`. A row is only published from
`queued`, and one that failed with `maybeLive` is never retried automatically.
