# Daily Digest Automation

This folder generates reviewable digest drafts for `4teen.me/blog`. Creating a
draft does not publish it.

The pipeline is intentionally different from the old Make scenario:

- one daily digest per day
- no social posting in the core pipeline
- content is published as one English blog article per day
- images are generated as unique 4TEEN editorial visuals from article context
- content is written as a founder-style market article in Stan's voice

## Pipeline

1. Read RSS feed items from `https://rss.app/feeds/v1.1/tKryunfPwo68YKWa.json`
2. Deduplicate and pick the digest window for the day
3. Fetch article pages and extract raw text + source image candidates
4. Run `Article Analysis Bot` on each article
5. Rank, filter, and cluster analysis cards
6. Run `Daily Digest Writer Bot` to produce the final long-form blog article
7. Generate `3` branded editorial visuals from the article context
8. Write a candidate blog snapshot and its new images into the draft directory
9. Review and merge only the intended snapshot change and images; the update to
   protected `main` queues a separate website deployment for approval

## Assistant set

- `prompts/article-analysis-bot.md`
- `prompts/daily-digest-writer.md`
- `prompts/tronix-rent-seo-writer.md`

## Partner SEO article generation

For editorial partner articles that should live inside the 4TEEN blog snapshot layer, use:

- `node scripts/blog-automation/generate-tronix-rent-seo-posts.mjs`

This generator:

- uses the existing OpenAI runtime credentials
- writes full English editorial articles rather than landing-page fragments
- targets problem-first search intent around TRON Energy, USDT TRC20 fees, and resource errors
- returns snapshot-ready blog post objects that can be merged into the site blog layer

## Structured outputs

- `schemas/article-analysis-card.schema.json`

## Site publishing target

The daily digest should still fill the blog fields the site already expects:

- `slug`
- `title`
- `excerpt`
- `seoTitle`
- `seoDescription`
- `publishedAt`
- `coverImageUrl`
- `coverImageAlt`
- `keywords`
- `sourceUrl`
- `contentMarkdown`
- `previewImageUrls`

## Cheap/generated fields

The old Make blueprint generated these low-cost metadata fields, and they are still worth keeping:

- title
- slug
- keywords
- meta description
- summary / excerpt
- body content

For the new article flow, these stay generated, but at the final article level rather than per source article row.

## Image policy

We generate images from the article context rather than reusing upstream visuals directly.

- produce `3` unique branded visuals
- keep all outputs at `16:9`
- use a 4TEEN treatment:
  - orange / graphite grade
  - controlled darkening
  - subtle grid
  - subtle noise
  - premium editorial atmosphere

## Cutover checklist

1. Require reviewed changes to `main`, including changes to workflows and
   automation scripts. Set both GitHub environments to allow only `main`.
2. In `website-digest`, add only the website project secret `OPENAI_API_KEY`.
   In `website-production`, require deployment reviewers (prevent self-review
   and admin bypass) and add only `CLOUDFLARE_API_TOKEN` and the
   `CLOUDFLARE_ACCOUNT_ID` variable. Scope the token to the existing
   `4teen-website` Worker. Do not set these secrets at repository scope or copy
   wallet DB, Telegram admin, or broker credentials.
3. Leave both repository variables `WEBSITE_DIGEST_ENABLED` and
   `WEBSITE_DEPLOY_ENABLED` unset until the corresponding path is approved.
   Run **Daily Blog Draft** on `main` with `prepare_draft` unchecked. This
   runs offline fixtures and a public RSS smoke without a model call, images,
   snapshot writes, Git writes, artifact upload, or Cloudflare access.
4. Set `WEBSITE_DIGEST_ENABLED=true` to enable draft generation, then run it
   once with `prepare_draft` checked. The schedule is unchanged (`06:30 UTC`).
   Drafts use the existing UTC date, feed and model defaults, and skip dates
   already present in the committed snapshot. A provider failure fails the draft
   job; it does not upload a fallback draft. A successful run uploads a
   repository-relative snapshot and the new digest images for review, never a
   commit or a deploy. Apply the new record and images through a reviewed PR;
   don't overwrite a newer snapshot with an older artifact.
5. Once the production environment and its independent approval gate are
   configured and verified, set `WEBSITE_DEPLOY_ENABLED=true`. Updates to
   protected `main` then queue **Deploy Website**; approve the run for the
   latest revision. To validate the initial cutover without a content change,
   dispatch it on current `main` with `confirm_deploy` checked. Verify public
   routes and assets on the existing Worker and domain. The watchdog reports
   freshness only.

Legacy paths: keep **Localization Queue** disabled until its direct-main write
path is reviewed. **Localize One Page** still gets its localization key from
the old ops service; it no longer deploys the site. **Ops Remote Runner** still
uses the old broker for non-deployment operations, but blocks website deploy
requests. The unused-in-Actions `scripts/ops-remote-runner.mjs` and local
`pnpm cf:deploy` can still deploy with authority supplied outside these
workflows: retire old callers and revoke legacy website deploy tokens before
arming production. Check for pending runs of old workflow revisions as well.
Retire callers of the old `daily-blog-publish` and `website-deploy` dispatch
events; the new workflows do not listen for them.

Local verification without credentials:

```sh
node --test scripts/blog-automation/daily-digest-runner.test.mjs
ruby scripts/blog-automation/website-workflows.test.rb
node scripts/blog-automation/daily-digest-runner.mjs --dry-run
```

The runner requires either `--dry-run` or `--draft-dir <new-directory>`.
Neither mode reads dotenv or writes to the tracked snapshot, database,
Telegram, or Cloudflare. A manual local `--date YYYY-MM-DD` is supported but
is not exposed as a GitHub workflow input.
