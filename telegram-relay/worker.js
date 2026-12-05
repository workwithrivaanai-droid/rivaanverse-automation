// Cloudflare Worker (free plan): receives Telegram button taps and starts GitHub workflows:
//   pick:<date>:<n> -> 2-build.yml   cancel:<run id> -> cancel.yml   skip:<date> -> nothing
//   rerun:<date> -> 1-scripts.yml (a new set of 4 scripts; the runner enforces max 3 sets a day)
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

export default {
  async fetch(req, env) {
    if (req.method !== "POST") return new Response("ok");
    if (req.headers.get("x-telegram-bot-api-secret-token") !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response("unauthorized", { status: 401 });
    }
    const update = await req.json().catch(() => ({}));
    const cb = update.callback_query;
    if (!cb) return new Response("ok");

    const chatId = String(cb.message?.chat?.id ?? "");
    if (chatId !== String(env.TELEGRAM_CHAT_ID)) {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "Not allowed" });
      return new Response("ok");
    }

    const [action, a1, a2] = String(cb.data || "").split(":");
    const msg = { chat_id: chatId, message_id: cb.message.message_id };
    const done = async (toast, text) => {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: toast });
      // Remove the buttons so the same choice can't be sent twice.
      await tg(env, "editMessageReplyMarkup", { ...msg, reply_markup: { inline_keyboard: [] } });
      if (text) await tg(env, "sendMessage", { chat_id: chatId, text });
    };

    if (action === "pick" && /^\d{4}-\d{2}-\d{2}$/.test(a1) && /^[1-4]$/.test(a2)) {
      const err = await dispatch(env, "2-build.yml", { date: a1, choice: a2 });
      await done(err ? "Failed" : `Script ${a2} chosen`,
        err ? `Could not start the build: ${err}` : `Building reel from script ${a2}. Preview comes in about 60-90 min; it posts at 6:00 PM.`);
    } else if (action === "rerun" && /^\d{4}-\d{2}-\d{2}$/.test(a1)) {
      const err = await dispatch(env, "1-scripts.yml", { rerun: "1" });
      await done(err ? "Failed" : "Writing new scripts",
        err ? `Could not start new scripts: ${err}` : "Writing 4 new scripts (different stories). They arrive in about 5-10 min.");
    } else if (action === "skip") {
      await done("Skipped", "Skipped today. Nothing will be built or posted.");
    } else if (action === "cancel" && /^\d+$/.test(a1)) {
      const err = await dispatch(env, "cancel.yml", { run_id: a1 });
      await done(err ? "Failed" : "Cancelling", err ? `Could not cancel: ${err}. Cancel it on GitHub before 6 PM.` : null);
    } else {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id, text: "Unknown action" });
    }
    return new Response("ok");
  },
};
