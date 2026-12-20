// Cloudflare Worker (free plan): receives Telegram button taps and starts GitHub workflows:
//   pick:<date>:<n>[:<slot>] -> 2-build.yml   cancel:<run id> -> cancel.yml   skip:<date>[:<slot>] -> nothing
//   rerun:<date>[:<slot>] -> 1-scripts.yml for that reel (a new set of 4; the runner enforces max 3 sets a day per reel)
//   slot (2026-12-20): am = 7 AM news, mid = 12 PM faceless, pm = 7 PM story; missing = am (buttons sent before the change).
// Typed commands (owner's chat only): /scripts [am|mid|pm] [topic] -> 1-scripts.yml now, /help.
// One-time setup: GET /setup?key=<SETUP_KEY> re-registers the webhook (button taps + messages) and the "/" menu, using the
// secrets already stored here. It only works while the SETUP_KEY secret exists; delete that secret after running it.
//
// Security:
//  - Telegram must send the secret header we registered with setWebhook (TELEGRAM_WEBHOOK_SECRET), else 401.
//  - Only taps from the owner's chat (TELEGRAM_CHAT_ID) are accepted.
//  - The GitHub token is a fine-grained PAT limited to this one repo with "Actions: read and write" only.
// Secrets (wrangler secret put ...): TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, TELEGRAM_CHAT_ID, GITHUB_TOKEN
// Vars (wrangler.toml): GITHUB_REPO ("owner/rivaanverse-autopilot"), GITHUB_REF ("main")

const tg = (env, method, body) =>
  fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

async function dispatch(env, workflow, inputs) {
  const r = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/${workflow}/dispatches`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: "application/vnd.github+json",
        "user-agent": "rivaanverse-telegram-relay",
        "x-github-api-version": "2022-11-28",
      },
      body: JSON.stringify({ ref: env.GITHUB_REF || "main", inputs }),
    },
  );
  return r.status === 204 ? null : `GitHub said ${r.status}`;
}

const SLOTS = { am: { label: "7 AM news", time: "7:00 AM" }, mid: { label: "12 PM faceless", time: "12:00 PM" }, pm: { label: "7 PM story", time: "7:00 PM" } };
const slotOf = (x) => (SLOTS[x] ? x : "am");

const HELP = "Commands:\n/scripts - write the 4 script options for each of tomorrow's 3 reels now\n/scripts am|mid|pm - only that reel (7 AM news, 12 PM faceless, 7 PM story)\n/scripts pm <topic> - that reel, about a topic you choose\n/help - this list";

async function setup(req, env) {
  const key = new URL(req.url).searchParams.get("key");
  if (!env.SETUP_KEY || key !== env.SETUP_KEY) return new Response("not found", { status: 404 });
  const url = new URL(req.url).origin;
  const hook = await (await tg(env, "setWebhook", {
    url, secret_token: env.TELEGRAM_WEBHOOK_SECRET, allowed_updates: ["callback_query", "message"],
  })).json();
  const cmds = await (await tg(env, "setMyCommands", { commands: [
    { command: "scripts", description: "Write scripts for tomorrow's 3 reels (or: /scripts am|mid|pm [topic])" },
    { command: "help", description: "List the commands" },
  ] })).json();
  return Response.json({ webhook: hook.ok, commands: cmds.ok });
}

async function onMessage(env, m) {
  const chatId = String(m.chat?.id ?? "");
  if (chatId !== String(env.TELEGRAM_CHAT_ID)) return;        // ignore everyone else, silently
  const text = String(m.text || "").trim();
  const [cmd, ...rest] = text.split(/\s+/);
  const name = cmd.toLowerCase().replace(/@.*$/, "");          // "/scripts@botname" -> "/scripts"
  const say = (t) => tg(env, "sendMessage", { chat_id: chatId, text: t });
  if (name === "/scripts") {
    const first = (rest[0] || "").toLowerCase();
    const slot = SLOTS[first] ? first : "";
    const topic = (slot ? rest.slice(1) : rest).join(" ").slice(0, 200);
    const err = await dispatch(env, "1-scripts.yml", { rerun: "1", ...(slot ? { slot } : {}), ...(topic ? { topic } : {}) });   // rerun=1 keeps the 3-sets-a-day limit
    await say(err ? `Could not start the scripts: ${err}` :
      `Writing 4 scripts for ${slot ? `the ${SLOTS[slot].label} reel` : "each of the 3 reels (7 AM, 12 PM, 7 PM)"}${topic ? ` about: ${topic}` : ""}. They arrive in about ${slot ? "5-10" : "15-30"} min.`);
  } else if (name === "/help" || name === "/start") {
    await say(HELP);
  }
}

export default {
  async fetch(req, env) {
    if (req.method === "GET" && new URL(req.url).pathname === "/setup") return setup(req, env);
    if (req.method !== "POST") return new Response("ok");
    if (req.headers.get("x-telegram-bot-api-secret-token") !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response("unauthorized", { status: 401 });
    }
    const update = await req.json().catch(() => ({}));
    if (update.message) { await onMessage(env, update.message); return new Response("ok"); }
    const cb = update.callback_query;
    if (!cb) return new Response("ok");

    const chatId = String(cb.message?.chat?.id ?? "");
    if (chatId !== String(env.TELEGRAM_CHAT_ID)) {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "Not allowed" });
      return new Response("ok");
    }

    const [action, a1, a2, a3] = String(cb.data || "").split(":");
    const msg = { chat_id: chatId, message_id: cb.message.message_id };
    const done = async (toast, text) => {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: toast });
      // Remove the buttons so the same choice can't be sent twice.
      await tg(env, "editMessageReplyMarkup", { ...msg, reply_markup: { inline_keyboard: [] } });
      if (text) await tg(env, "sendMessage", { chat_id: chatId, text });
    };

    if (action === "pick" && /^\d{4}-\d{2}-\d{2}$/.test(a1) && /^[1-4]$/.test(a2)) {
      const slot = slotOf(a3);
      const err = await dispatch(env, "2-build.yml", { date: a1, choice: a2, slot });
      await done(err ? "Failed" : `Script ${a2} chosen`,
        err ? `Could not start the build: ${err}` : `Building the ${SLOTS[slot].label} reel from script ${a2}. Preview comes in about 60-90 min (longer if another reel is building); it posts at ${SLOTS[slot].time} on ${a1}.`);
    } else if (action === "rerun" && /^\d{4}-\d{2}-\d{2}$/.test(a1)) {
      const slot = slotOf(a2);
      const err = await dispatch(env, "1-scripts.yml", { rerun: "1", slot });
      await done(err ? "Failed" : "Writing new scripts",
        err ? `Could not start new scripts: ${err}` : `Writing 4 new ${SLOTS[slot].label} scripts (different stories). They arrive in about 5-10 min.`);
    } else if (action === "skip") {
      const slot = slotOf(a2);
      await done("Skipped", `Skipped the ${SLOTS[slot].label} reel for ${a1}. Nothing will be built or posted for it.`);
    } else if (action === "cancel" && /^\d+$/.test(a1)) {
      const err = await dispatch(env, "cancel.yml", { run_id: a1 });
      await done(err ? "Failed" : "Cancelling", err ? `Could not cancel: ${err}. Cancel it on GitHub before 7:00 AM.` : null);
    } else {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "Unknown action" });
    }
    return new Response("ok");
  },
};
