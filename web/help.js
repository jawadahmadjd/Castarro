// Help & Guides: step-by-step guides shown under Settings / Help.
// Clippings live in web/help/ (<name>-light.png and <name>-dark.png, captured at 1.5x) and are rendered from a
// demo copy of the real UI, so they never show anyone's channel, titles or stream keys.

const HELP_GROUPS = [
  { id: "start", label: "Get started" },
  { id: "live", label: "Go live" },
  { id: "always", label: "Run 24/7" },
  { id: "keep", label: "Keep it running" },
];

const HELP_GUIDES = [
  {
    id: "quick-start",
    group: "start",
    icon: "sparkle",
    title: "Your first live stream",
    summary: "The whole setup in five steps. Each step links to a longer guide.",
    steps: [
      { text: "<b>Add a channel.</b> One Castarro channel = one YouTube channel.", guide: "add-channel", clip: "sidebar-channels" },
      { text: "<b>Connect YouTube</b> on the YouTube page, or paste a stream key from YouTube Studio.", guide: "connect-youtube", clip: "youtube-account" },
      { text: "<b>Add your videos</b> and encode them once, so streaming uses almost no CPU.", guide: "add-videos", clip: "encoder" },
      { text: "<b>Write the live title</b>, pick the privacy and add a thumbnail in Live Settings.", guide: "go-live", clip: "live-settings" },
      { text: "<b>Press Start Stream.</b> YouTube goes live a few seconds later.", guide: "go-live" },
    ],
  },
  {
    id: "add-channel",
    group: "start",
    icon: "plus",
    title: "Add a channel",
    summary: "A channel keeps one YouTube channel's connection, stream keys, videos and history together.",
    route: "",
    steps: [
      { text: "In the sidebar, under <b>Channels</b>, click <b>Add Channel</b>.", clip: "sidebar-channels" },
      { text: "Type a <b>Channel name</b> you will recognise. Adding a picture is optional.", clip: "add-channel-dialog" },
      { text: "Leave <b>Chrome Profile</b> on <b>Auto-Detect Profile</b>, unless you use several Chrome profiles for YouTube Studio. Then pick the profile that is signed in to this channel." },
      { text: "Click <b>Save Settings</b>. The new channel appears in the sidebar; click it to work on it." },
    ],
    tips: ["Everything under <b>Channel Tools</b> (YouTube, Streams, History…) always works on the channel selected in the sidebar."],
  },
  {
    id: "connect-youtube",
    group: "start",
    icon: "youtube",
    title: "Connect your YouTube account",
    summary: "Connecting lets Castarro create broadcasts, set titles and thumbnails, and check your stream key.",
    route: "youtube",
    steps: [
      { text: "Select the channel in the sidebar, then open <b>YouTube</b> under Channel Tools." },
      { text: "Open the <b>YouTube Account</b> card and click <b>Connect</b>.", clip: "youtube-account" },
      { text: "Your browser opens Google sign-in. Choose the Google account that owns this YouTube channel and allow access." },
      { text: "Come back to Castarro. The card now says <b>Connected</b> and shows the channel name." },
    ],
    tips: [
      "Prefer not to connect? Open <b>Stream Settings</b> and paste a <b>Manual stream key</b>. You find it in YouTube Studio under <b>Create → Go live → Stream</b>.",
      "If the channel shows <b>Reconnect account</b>, Google has ended the sign-in. Click <b>Connect</b> again; your settings stay as they are.",
    ],
    extraClips: [{ clip: "stream-settings", caption: "Stream Settings: the manual stream key and stream behaviour." }],
  },
  {
    id: "add-videos",
    group: "start",
    icon: "film",
    title: "Add and prepare videos",
    summary: "Encode each video once. After that, Castarro sends it to YouTube as-is, with almost no CPU or GPU use.",
    route: "youtube",
    steps: [
      { text: "On the <b>YouTube</b> page, open the <b>Encoder</b> card and click <b>Add Videos</b>. Pick your video files.", clip: "encoder" },
      { text: "Click <b>Encode Videos</b>. Castarro converts them into a stream-ready format. This runs once per video and can take a while for long files. Use <b>Encode Lower Res</b> if you want a smaller resolution." },
      { text: "Finished videos appear in the <b>Videos</b> card. Drag them into the order you want; click <b>x</b> to remove one.", clip: "videos" },
      { text: "Already have stream-ready files made elsewhere? Use <b>Import Videos</b> in the Videos card instead of encoding again." },
    ],
    tips: [
      "Videos stored in Google Drive can be streamed directly from the <b>Cloud Videos</b> card after you click <b>Connect Google Drive</b>.",
      "If a file with the same name already exists, the new one is saved as <b>-v2</b>, so nothing is overwritten.",
    ],
  },
  {
    id: "go-live",
    group: "live",
    icon: "broadcast",
    title: "Go live with one stream",
    summary: "Set the title and privacy, then press Start Stream. Stopping works the same way.",
    route: "youtube",
    steps: [
      { text: "On the <b>YouTube</b> page, open <b>Live Settings</b>. Fill in the <b>Title</b>, <b>Privacy</b> (public, unlisted or private), <b>Description</b> and an optional <b>Thumbnail</b> (JPG or PNG, up to 2 MB).", clip: "live-settings" },
      { text: "In <b>Stream Settings</b>, keep <b>Loop playlist</b> on to play your videos again and again, and <b>Restart if stream exits</b> on so a dropped connection recovers by itself.", clip: "stream-settings" },
      { text: "Click <b>Start Stream</b> at the top right. Castarro starts sending video and YouTube shows you as live within a few seconds." },
      { text: "Watch the <b>Dashboard</b>: the preview, the uptime and the live history show what is on air." },
      { text: "To end, click <b>Stop Stream</b>. YouTube closes the broadcast shortly after." },
    ],
    tips: ["If YouTube keeps a blank live page after you stop, turn on <b>Auto-stop</b> for that broadcast in YouTube Studio."],
  },
  {
    id: "multi-stream",
    group: "live",
    icon: "streams",
    title: "Several stream keys on one channel",
    summary: "The Streams page holds many reusable stream keys for one channel, each with its own video and title.",
    route: "streams",
    steps: [
      { text: "Open <b>Streams</b> under Channel Tools and click <b>Add Stream</b>.", clip: "streams-header" },
      { text: "Give it a <b>Stream Name</b> and paste the <b>YouTube Stream Key</b>. Title, privacy and start time are optional; you can set them later.", clip: "add-stream-dialog" },
      { text: "Click the stream's name to open it. Under <b>Source</b>, check the key and click <b>Choose videos</b> to pick what it plays.", clip: "stream-card-open" },
      { text: "Set the <b>Broadcast</b> privacy, and tick <b>Also stream to Shorts (vertical)</b> if you want the vertical version too. Use <b>Edit</b> next to the title to change the title, description and thumbnail." },
      { text: "Click <b>Start Stream</b> on the card. <b>Studio</b> opens that broadcast in YouTube Studio; <b>Schedule Stream</b> creates the YouTube broadcast ahead of time without going live." },
    ],
    tips: ["Want the streams to take turns around the clock? Set them up here, then use the <b>Sequential Relay</b>."],
  },
  {
    id: "relay",
    group: "always",
    icon: "relay",
    title: "Run 24/7 with the Sequential Relay",
    summary: "The relay plays your streams one after another (Stream 1 → Stream 2 → …), with a short gap between them, day and night.",
    route: "streams",
    steps: [
      { text: "First set up every stream on the <b>Streams</b> page with a stream key and a video (see <b>Several stream keys on one channel</b>). The order of the cards is the play order." },
      { text: "In the <b>Sequential Relay</b> panel, set <b>Run each stream for</b>, for example 6 h. Tick <b>Add up to … random minutes</b> to vary the length a little each time.", clip: "relay-timing" },
      { text: "Set the <b>Gap between streams</b>. It must be at least 1 minute, because YouTube needs about a minute to close the previous broadcast." },
      { text: "Tick <b>After the last stream, start again from Stream 1</b> to keep going forever." },
      { text: "Click <b>Start Relay</b>. The panel shows what is on air now and what comes next.", clip: "relay-panel" },
    ],
    tips: [
      "The stream on air shows <b>Relay · time left</b>; the next one shows <b>Next in Relay</b>.",
      "<b>Stop Stream</b> on a card stops only that stream: the relay moves on to the next one. <b>Stop Relay</b> ends the rotation.",
    ],
  },
  {
    id: "title-sets",
    group: "always",
    icon: "tag",
    title: "Rotate titles and thumbnails",
    summary: "Give each stream several title sets. Every relay round, all streams move to their next set.",
    route: "streams",
    steps: [
      { text: "Open a stream card. In the <b>Title sets</b> row, click <b>+ Add set</b> and fill in a title, description and thumbnail. Add as many sets as you like.", clip: "title-sets" },
      { text: "Round 1 uses Set 1, round 2 uses Set 2, and so on. After the last set, it starts again at Set 1. The relay panel tells you which set is on air now." },
      { text: "The <b>Default title</b> is only used when a stream has no sets." },
      { text: "To load many titles at once, click <b>Import Titles (.md)</b> in the relay panel and pick a Markdown file written like the example below.", clip: "title-import" },
    ],
    code: "### Stream 1: Morning mix\n**Titles**\n1. Calm morning music LIVE | Focus and study\n2. Peaceful piano LIVE | Relax and unwind\n\n### Stream 2: Evening mix\n**Titles**\n1. Evening jazz LIVE | Dinner and chill\n2. Night lo-fi LIVE | Sleep and study",
    tips: [
      "<b>Stream 1</b> in the file is the first card on the Streams page, <b>Stream 2</b> the second, and so on.",
      "Importing replaces the titles only. Thumbnails and descriptions you already added keep their place.",
    ],
  },
  {
    id: "stream-loop",
    group: "always",
    icon: "refresh",
    title: "24/7 loop for a single stream",
    summary: "With just one stream key, the loop stops the broadcast after a set time, waits, then starts a fresh one.",
    route: "youtube",
    steps: [
      { text: "On the <b>YouTube</b> page, open <b>24/7 Stream Loop</b> and tick <b>Enable Stream Loop</b>.", clip: "stream-loop" },
      { text: "Set <b>Run each stream for</b> and <b>Cooldown before restart</b>." },
      { text: "Optional: tick <b>Randomize stream and cooldown</b> and add a few random minutes so the times vary." },
    ],
    tips: ["Have several stream keys? Use the <b>Sequential Relay</b> on the Streams page instead."],
  },
  {
    id: "badges",
    group: "keep",
    icon: "check",
    title: "What the badges mean",
    summary: "The small labels on channels and stream cards, explained.",
    badges: true,
  },
  {
    id: "background",
    group: "keep",
    icon: "monitor",
    title: "Closing, updates and restarts",
    summary: "Your streams keep running when you close the window or update Castarro.",
    steps: [
      { text: "<b>Close UI Only</b> closes the window. Streams and the relay keep running in the background; open Castarro again to see them.", clip: "sidebar-footer" },
      { text: "<b>Stop Streams and Exit</b> stops every stream and closes Castarro completely." },
      { text: "<b>Check for Updates</b> looks for a new version. Updates download in the background and the window restarts by itself, while live streams keep running." },
      { text: "The streaming engine switches to the new version only when no stream is running, so it never interrupts a broadcast." },
    ],
    tips: ["On a Linux server, Castarro starts by itself after a reboot and resumes the relay where it was, with no desktop login needed."],
  },
  {
    id: "troubleshoot",
    group: "keep",
    icon: "pulse",
    title: "When something goes wrong",
    summary: "Where to look, and fixes for the most common problems.",
    route: "troubleshoot",
    steps: [
      { text: "Check the <b>bell</b> at the top right: it lists recent alerts for the channel." },
      { text: "Open <b>Troubleshoot</b> under Channel Tools. <b>Activity</b> shows every event, newest first. Click <b>Copy</b> to send it to support.", clip: "troubleshoot" },
    ],
    faq: [
      { q: "The channel says “Disconnected” or “Reconnect account”.", a: "Castarro is not signed in to that YouTube account, or Google ended the sign-in. Streams that use a stream key keep running. Open YouTube → YouTube Account and click <b>Connect</b> again." },
      { q: "“Stream key not verified”.", a: "The key may belong to another channel. Copy the key again from YouTube Studio, or connect the account so Castarro can check it." },
      { q: "The stream shows “Reconnecting…”.", a: "The connection dropped and Castarro is restarting it by itself. If it keeps happening, check your internet connection and that the video files still exist." },
      { q: "YouTube shows a blank live page after stopping.", a: "Turn on <b>Auto-stop</b> for that broadcast in YouTube Studio." },
      { q: "The preview says “warming up”.", a: "That is normal for the first few seconds of a stream. The broadcast itself is not affected." },
    ],
  },
  {
    id: "transfer",
    group: "keep",
    icon: "transfer",
    title: "Move Castarro to another PC",
    summary: "Copy your channels, settings, videos and history to a new computer.",
    route: "transfer",
    steps: [
      { text: "On the old PC, open <b>Transfer</b> and click <b>Create Package</b>. Castarro makes a folder with everything in it.", clip: "transfer" },
      { text: "Copy that folder to the new PC with a USB drive, external disk, cloud storage or network share." },
      { text: "On the new PC, install Castarro, open <b>Transfer</b> and click <b>Import Package</b>. Anything already there is backed up first." },
    ],
    tips: ["Stop the streams on the old PC before you start them on the new one, so two computers never send to the same stream key."],
  },
];

const HELP_FAQ = [
  { q: "Does streaming use a lot of CPU or GPU?", a: "No. Videos are encoded once, then sent to YouTube as they are, so a live stream uses very little." },
  { q: "Can I close the window?", a: "Yes. Use <b>Close UI Only</b> and your streams keep running." },
  { q: "Will an update stop my streams?", a: "No. The window restarts, but live streams and the relay keep going. The streaming engine updates only when nothing is on air." },
  { q: "Why is there a gap between relay streams?", a: "YouTube needs about a minute to close one broadcast before the next starts on the same channel." },
  { q: "Stop Stream, Stop Relay, Stop all streams: which is which?", a: "<b>Stop Stream</b> stops one stream (the relay moves to the next). <b>Stop Relay</b> ends the 24/7 rotation. <b>Stop all streams</b> in the sidebar stops everything on every channel." },
  { q: "Why didn't the title change?", a: "Title sets change when a new relay round starts, not in the middle of a broadcast. Streams without sets always use their default title." },
  { q: "Where do I find my stream key?", a: "In YouTube Studio: <b>Create → Go live → Stream</b>, then copy the stream key. Or connect your account and let Castarro create one." },
  { q: "Where are my stream keys stored?", a: "Only on this computer. Castarro hides them on screen until you click <b>Show key</b>." },
];

const HELP_BADGES = [
  { html: '<span class="badge live">● LIVE on YouTube</span>', text: "Castarro is sending video and YouTube confirms the broadcast is live." },
  { html: '<span class="badge live">● RUNNING</span>', text: "Castarro is sending video; YouTube has not confirmed it yet. Usually changes to LIVE within a minute." },
  { html: '<span class="badge warn">Reconnecting...</span>', text: "The connection dropped and Castarro is restarting the stream by itself." },
  { html: '<span class="badge is-stopped">Stopped</span>', text: "Nothing is being sent for this stream." },
  { html: '<span class="badge live">Relay · 12m left</span>', text: "This stream is on air in the Sequential Relay, with the time left in its turn." },
  { html: '<span class="badge primary">Next in Relay</span>', text: "This stream goes on air after the current one." },
  { html: '<span class="badge primary">Set 5/8</span>', text: "The title set on air right now: set 5 of 8." },
  { html: '<span class="badge warn">Disconnected</span>', text: "Castarro is not signed in to this channel's YouTube account (never connected, or Google ended the sign-in). Streaming with a stream key still works; click Connect on the YouTube page to manage titles and broadcasts again." },
];

const helpState = { guide: "quick-start", query: "", renderedKey: "" };

function helpGuideById(id) {
  return HELP_GUIDES.find((guide) => guide.id === id) || null;
}

function helpPlainText(html) {
  return String(html || "").replace(/<[^>]+>/g, " ");
}

function helpGuideMatches(guide, query) {
  if (!query) return true;
  const haystack = [
    guide.title,
    guide.summary,
    ...(guide.steps || []).map((step) => step.text),
    ...(guide.tips || []),
    ...(guide.faq || []).flatMap((item) => [item.q, item.a]),
    guide.code || "",
  ].map(helpPlainText).join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

function helpFaqMatches(item, query) {
  if (!query) return true;
  const haystack = helpPlainText(`${item.q} ${item.a}`).toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

function helpClip(name, alt) {
  if (!name) return "";
  const safe = escapeAttr(name);
  const label = escapeAttr(alt || "Screenshot");
  return `
    <figure class="help-clip">
      <img class="help-clip-light" srcset="help/${safe}-light.png 1.5x" alt="${label}" loading="lazy" onerror="this.remove()">
      <img class="help-clip-dark" srcset="help/${safe}-dark.png 1.5x" alt="${label}" loading="lazy" onerror="this.remove()">
    </figure>
  `;
}

function renderHelpNav() {
  const query = helpState.query.trim();
  const groups = HELP_GROUPS.map((group) => {
    const guides = HELP_GUIDES.filter((guide) => guide.group === group.id && helpGuideMatches(guide, query));
    if (!guides.length) return "";
    return `
      <div class="help-nav-group">
        <span class="help-nav-label">${escapeHtml(group.label)}</span>
        ${guides.map((guide) => `
          <button class="help-nav-item ${guide.id === helpState.guide ? "active" : ""}" type="button" onclick="openHelpGuide('${escapeJs(guide.id)}')">
            ${uiIcon(guide.icon)}<span>${escapeHtml(guide.title)}</span>
          </button>
        `).join("")}
      </div>
    `;
  }).join("");
  const faqVisible = HELP_FAQ.some((item) => helpFaqMatches(item, query));
  const faqLink = faqVisible ? `
    <div class="help-nav-group">
      <span class="help-nav-label">Questions</span>
      <button class="help-nav-item ${helpState.guide === "faq" ? "active" : ""}" type="button" onclick="openHelpGuide('faq')">
        ${uiIcon("chat")}<span>Common questions</span>
      </button>
    </div>
  ` : "";
  return groups || faqLink ? `${groups}${faqLink}` : `<p class="helper help-nav-empty">No guide matches “${escapeHtml(query)}”.</p>`;
}

function renderHelpSteps(guide) {
  if (!guide.steps?.length) return "";
  return `
    <ol class="help-steps">
      ${guide.steps.map((step, index) => {
        const linked = step.guide ? helpGuideById(step.guide) : null;
        return `
          <li class="help-step">
            <span class="help-step-number">${index + 1}</span>
            <div class="help-step-body">
              <p>${step.text}</p>
              ${linked ? `<button class="help-inline-link" type="button" onclick="openHelpGuide('${escapeJs(linked.id)}')">Read: ${escapeHtml(linked.title)} →</button>` : ""}
              ${helpClip(step.clip, helpPlainText(step.text).trim())}
            </div>
          </li>
        `;
      }).join("")}
    </ol>
  `;
}

function renderHelpFaqList(items) {
  return `
    <div class="help-faq">
      ${items.map((item) => `
        <details class="help-faq-item">
          <summary>${item.q}</summary>
          <p>${item.a}</p>
        </details>
      `).join("")}
    </div>
  `;
}

function renderHelpArticle() {
  if (helpState.guide === "faq") {
    const items = HELP_FAQ.filter((item) => helpFaqMatches(item, helpState.query.trim()));
    return `
      <header class="help-article-head">
        ${uiIconTile("chat", "blue")}
        <div>
          <h2>Common questions</h2>
          <p class="helper">Short answers to what people ask most.</p>
        </div>
      </header>
      ${renderHelpFaqList(items.length ? items : HELP_FAQ)}
    `;
  }
  const guide = helpGuideById(helpState.guide) || HELP_GUIDES[0];
  const routeLabel = guide.route && typeof workspaceRouteLabel === "function" ? workspaceRouteLabel(guide.route) : "";
  const index = HELP_GUIDES.indexOf(guide);
  const next = HELP_GUIDES[index + 1];
  return `
    <header class="help-article-head">
      ${uiIconTile(guide.icon, "blue")}
      <div>
        <h2>${escapeHtml(guide.title)}</h2>
        <p class="helper">${escapeHtml(guide.summary)}</p>
      </div>
      ${routeLabel ? `<button class="pill ghost small help-open-page" type="button" onclick="openHelpRoute('${escapeJs(guide.route)}')">Open ${escapeHtml(routeLabel)} ${uiIcon("external")}</button>` : ""}
    </header>
    ${renderHelpSteps(guide)}
    ${guide.code ? `<pre class="help-code"><code>${escapeHtml(guide.code)}</code></pre>` : ""}
    ${guide.badges ? `
      <div class="help-badge-table">
        ${HELP_BADGES.map((item) => `<div class="help-badge-row"><span class="help-badge-sample">${item.html}</span><p>${escapeHtml(item.text)}</p></div>`).join("")}
      </div>
    ` : ""}
    ${(guide.extraClips || []).map((extra) => `<div class="help-extra"><p class="helper">${escapeHtml(extra.caption)}</p>${helpClip(extra.clip, extra.caption)}</div>`).join("")}
    ${guide.faq?.length ? `<h3 class="help-subhead">Common problems</h3>${renderHelpFaqList(guide.faq)}` : ""}
    ${guide.tips?.length ? `
      <div class="help-tips">
        ${guide.tips.map((tip) => `<p>${uiIcon("sparkle")}<span>${tip}</span></p>`).join("")}
      </div>
    ` : ""}
    ${next ? `
      <footer class="help-article-foot">
        <button class="help-next" type="button" onclick="openHelpGuide('${escapeJs(next.id)}')">
          <small>Next guide</small>
          <span>${escapeHtml(next.title)} →</span>
        </button>
      </footer>
    ` : ""}
  `;
}

// Drawn only when the guide or search changes, never on the status refresh, so the page is still.
function renderHelpCenter(force = false) {
  const root = document.getElementById("helpCenter");
  if (!root) return;
  const key = `${helpState.guide}|${helpState.query}`;
  if (!force && helpState.renderedKey === key && root.childElementCount) return;
  helpState.renderedKey = key;
  if (!root.querySelector(".help-layout")) {
    root.innerHTML = `
      <div class="help-layout">
        <aside class="help-nav">
          <label class="help-search">
            <input id="helpSearchInput" type="search" placeholder="Search the guides" oninput="searchHelpGuides(this.value)">
          </label>
          <nav id="helpNavList" aria-label="Guides"></nav>
        </aside>
        <article class="help-article" id="helpArticle"></article>
      </div>
    `;
  }
  document.getElementById("helpNavList").innerHTML = renderHelpNav();
  document.getElementById("helpArticle").innerHTML = renderHelpArticle();
}

function searchHelpGuides(value) {
  helpState.query = String(value || "");
  const query = helpState.query.trim();
  const current = helpGuideById(helpState.guide);
  if (query && helpState.guide !== "faq" && current && !helpGuideMatches(current, query)) {
    const first = HELP_GUIDES.find((guide) => helpGuideMatches(guide, query));
    if (first) helpState.guide = first.id;
    else if (HELP_FAQ.some((item) => helpFaqMatches(item, query))) helpState.guide = "faq";
  }
  renderHelpCenter();
}

function openHelpGuide(id) {
  helpState.guide = id === "faq" || helpGuideById(id) ? id : "quick-start";
  const inHelp = typeof normalizeWorkspaceRoute === "function" && normalizeWorkspaceRoute(state.workspace.activeRoute) === "help";
  if (!inHelp && typeof setWorkspaceRoute === "function") {
    setWorkspaceRoute("help");
    return;
  }
  renderHelpCenter(true);
  const article = document.getElementById("helpArticle");
  if (article && article.getBoundingClientRect().top < 0) article.scrollIntoView({ block: "start" });
}

function openHelpRoute(route) {
  if (typeof openWorkspaceRoute === "function") openWorkspaceRoute(route);
}

// Small "?" button that opens a guide from anywhere in the app.
function helpLink(guideId, label) {
  const guide = helpGuideById(guideId);
  const text = label || (guide ? `How this works: ${guide.title}` : "Help");
  return `<button class="help-link" type="button" title="${escapeAttr(text)}" aria-label="${escapeAttr(text)}" onclick="event.stopPropagation(); openHelpGuide('${escapeJs(guideId)}')">?</button>`;
}

window.openHelpGuide = openHelpGuide;
window.openHelpRoute = openHelpRoute;
window.searchHelpGuides = searchHelpGuides;
window.renderHelpCenter = renderHelpCenter;
window.helpLink = helpLink;
