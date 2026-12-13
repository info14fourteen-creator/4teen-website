import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const runner = fileURLToPath(new URL("./daily-digest-runner.mjs", import.meta.url));
const snapshotPath = "scripts/blog-migration/out/content-table/blog-import.bundle.json";
const date = "2026-12-10";
const existingPost = { legacyId: "old-post", locale: "en", slug: "existing", title: "Keep this post" };

const preload = `data:text/javascript,${encodeURIComponent(`
  let aiCall = 0;
  globalThis.fetch = async (url) => {
    if (url === 'https://feed.test/daily') return Response.json({items:[{
      id:'fixture-1', url:'https://news.test/article', title:'Market context',
      content_text:'A fixture article on crypto markets and custody.', date_published:'2026-12-10T12:00:00Z'
    }]});
    if (url === 'https://news.test/article') return new Response('<title>Fixture News</title><article>Market context.</article>');
    if (url === 'https://api.openai.com/v1/responses' && process.env.OPENAI_API_KEY === 'fixture-key') {
      if (process.env.FIXTURE_AI_FAILURE === 'text') return new Response('fixture text failure', {status:503});
      const entries = [
        {article_id:'fixture-1', relevance_score:9},
        {article_id:'fixture-1', headline:'Market context', relevance_score:9},
        '# Fixture Market Digest\\n\\nCustody controls are the theme.',
        {title:'Fixture Market Digest', slug:'../fixture-market-digest', excerpt:'Custody controls.',
         seo_title:'Fixture Market Digest', seo_description:'Custody controls.', keywords:['custody']}
      ];
      const entry = entries[aiCall++];
      return Response.json({output_text: typeof entry === 'string' ? entry : JSON.stringify(entry)});
    }
    if (url === 'https://api.openai.com/v1/images/generations' && process.env.OPENAI_API_KEY === 'fixture-key') {
      if (process.env.FIXTURE_AI_FAILURE === 'image') return new Response('fixture image failure', {status:503});
      return Response.json({data:[{b64_json:'Zml4dHVyZS1pbWFnZQ=='}]});
    }
    throw new Error('Unexpected request in offline test: ' + url);
  };
`)}`;

function runFixture(t, args, { posts = [existingPost], env = {} } = {}) {
  const cwd = mkdtempSync(path.join(tmpdir(), "4teen-digest-test-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const snapshot = path.join(cwd, snapshotPath);
  const resultPath = path.join(cwd, "result.json");
  const original = JSON.stringify({ meta: {}, posts });
  const draft = path.join(cwd, "review-only");
  mkdirSync(path.dirname(snapshot), { recursive: true });
  mkdirSync(path.join(cwd, "scripts/blog-automation/config"), { recursive: true });
  cpSync(new URL("./prompts", import.meta.url), path.join(cwd, "scripts/blog-automation/prompts"), { recursive: true });
  writeFileSync(snapshot, original);
  writeFileSync(path.join(cwd, "scripts/blog-automation/config/pipeline-spec.json"), JSON.stringify({ feedUrl: "https://feed.test/daily" }));
  writeFileSync(path.join(cwd, ".env"), "OPENAI_API_KEY=fixture-from-dotenv\n");
  const run = spawnSync(process.execPath, ["--import", preload, runner, ...args.map((arg) => arg === "<draft>" ? draft : arg)], {
    cwd,
    env: { PATH: cwd, DAILY_DIGEST_RESULT_PATH: resultPath, ...env },
    encoding: "utf8",
    timeout: 10_000,
  });
  assert.ifError(run.error);
  assert.equal(readFileSync(snapshot, "utf8"), original, "tracked snapshot must not be edited");
  assert.equal(existsSync(path.join(cwd, "public")), false, "website assets must not be edited");
  return { ...run, draft, result: JSON.parse(readFileSync(resultPath, "utf8")) };
}

test("no-publish smoke exercises the feed and deterministic digest without any service credentials or assets", (t) => {
  const { status, stderr, result, draft } = runFixture(t, ["--dry-run", "--date", date], {
    env: { OPENAI_API_KEY: "fixture-key", ADMIN_TELEGRAM_BOT_TOKEN: "fixture-admin" },
  });
  assert.equal(status, 0, stderr);
  assert.equal(result.status, "dry-run");
  assert.equal(result.runDate, date);
  assert.equal(result.pipelineMode, "fallback");
  assert.equal(result.databaseSync, "skipped");
  assert.equal(existsSync(draft), false);
});

test("draft preparation fails closed without its explicitly scoped key, even with a dotenv key", (t) => {
  const { status, stderr, draft } = runFixture(t, ["--draft-dir", "<draft>", "--date", date]);
  assert.equal(status, 1);
  assert.match(stderr, /Missing required environment variable: OPENAI_API_KEY/);
  assert.equal(existsSync(draft), false);
});

test("calling the runner without an explicit non-production mode cannot enter the pipeline", (t) => {
  const { status, stderr, stdout, draft } = runFixture(t, ["--date", date], {
    env: { OPENAI_API_KEY: "fixture-key", DATABASE_URL: "fixture-db", ADMIN_TELEGRAM_BOT_TOKEN: "fixture-admin" },
  });
  assert.equal(status, 1);
  assert.match(stderr, /Choose either --dry-run or --draft-dir/);
  assert.equal(stdout, "");
  assert.equal(existsSync(draft), false);
});

test("preparing a date already in the committed snapshot is a no-op", (t) => {
  const { status, stderr, result, draft } = runFixture(t, ["--draft-dir", "<draft>", "--date", date], {
    posts: [{ ...existingPost, legacyId: "daily-digest:2026-12-10" }],
  });
  assert.equal(status, 0, stderr);
  assert.equal(result.status, "skipped");
  assert.equal(result.runDate, date);
  assert.equal(existsSync(draft), false);
});

test("draft generation refuses an invalid calendar date before processing the feed", (t) => {
  const { status, stderr, draft } = runFixture(t, ["--draft-dir", "<draft>", "--date", "2026-02-31"]);
  assert.equal(status, 1);
  assert.match(stderr, /Invalid digest date/);
  assert.equal(existsSync(draft), false);
});

test("a successful draft contains one new snapshot record and only its sanitized image paths", (t) => {
  const { status, stderr, result, draft } = runFixture(t, ["--draft-dir", "<draft>", "--date", date], {
    env: { OPENAI_API_KEY: "fixture-key", DATABASE_URL: "fixture-db", ADMIN_TELEGRAM_BOT_TOKEN: "fixture-admin" },
  });
  assert.equal(status, 0, stderr);
  assert.equal(result.status, "draft");
  assert.equal(result.databaseSync, "skipped");
  assert.equal(result.skippedDeploy, true);
  const { posts } = JSON.parse(readFileSync(path.join(draft, snapshotPath), "utf8"));
  assert.equal(posts.length, 2);
  assert.deepEqual(posts.find((post) => post.legacyId === existingPost.legacyId), existingPost);
  const post = posts.find((entry) => entry.legacyId === "daily-digest:2026-12-10");
  assert.equal(post.slug, "fixture-market-digest");
  assert.equal(post.coverImageUrl, "/blog/digests/2026-12-10/fixture-market-digest/fixture-market-digest-1.jpg");
  assert.equal(readFileSync(path.join(draft, "public", post.coverImageUrl), "utf8"), "fixture-image");
});

for (const failure of ["text", "image"]) {
  test(`${failure} provider failure cannot return a successful or fallback draft`, (t) => {
    const { status, result, draft } = runFixture(t, ["--draft-dir", "<draft>", "--date", date], {
      env: { OPENAI_API_KEY: "fixture-key", FIXTURE_AI_FAILURE: failure },
    });
    assert.equal(status, 1);
    assert.equal(result.status, "error");
    assert.equal(existsSync(path.join(draft, snapshotPath)), false);
  });
}
