import { readCache, writeCache } from "./cache.js";
import { createElement } from "./dom.js";

const GUILD_ID = "1537009257898049556";
const WIDGET_URL = `https://discord.com/api/guilds/${GUILD_ID}/widget.json`;
const CACHE_KEY = "nira-discord-widget";
const CACHE_MS = 5 * 60 * 1000;
const BOTS = new Set([
  "carl-bot",
  "chillbot",
  "wick",
  "statbot",
  "jockie music",
  "make it a quote",
  "yagpdb.xyz",
  "disboard",
  "arcane",
  "texit",
  "compiler",
  "color-chan",
  "thread-watcher",
]);

/**
 * @param {!Object} member
 * @return {!HTMLElement}
 */
function createMember(member) {
  const item = createElement("li", "dw-member");
  const avatar = createElement("span", "dw-avatar");
  const image = createElement("img");
  image.src = member.avatar_url;
  image.alt = "";
  image.width = 24;
  image.height = 24;
  image.loading = "lazy";
  const status = createElement(
    "span",
    `dw-dot dw-${member.status || "online"}`,
  );
  avatar.append(image, status);
  item.append(avatar, createElement("span", "dw-name", member.username));
  return item;
}

/**
 * @param {!Object} data
 * @param {!HTMLElement} widget
 * @param {!HTMLElement} count
 * @param {!HTMLElement} list
 */
function render(data, widget, count, list) {
  const all = data.members || [];
  const members = all
    .filter((member) => {
      return !BOTS.has(member.username.toLowerCase());
    })
    .sort((a, b) => {
      return a.username.toLowerCase().localeCompare(b.username.toLowerCase());
    });
  const hidden = all.length - members.length;
  const online =
    typeof data.presence_count === "number"
      ? data.presence_count - hidden
      : members.length;
  if (online < 1) {
    return;
  }

  count.textContent = online.toLocaleString();
  count.parentNode.lastChild.textContent =
    online === 1 ? " member online" : " members online";
  list.replaceChildren(...members.map(createMember));
  widget.hidden = false;
}

/** @return {!Promise<void>} */
async function initializeWidget() {
  const widget = document.getElementById("discord-widget");
  const count = document.getElementById("dw-count");
  const list = document.getElementById("dw-list");
  if (!widget || !count || !list) {
    return;
  }

  try {
    let data = readCache("sessionStorage", CACHE_KEY, CACHE_MS);
    if (!data) {
      const response = await fetch(WIDGET_URL);
      if (!response.ok) {
        return;
      }
      data = await response.json();
      writeCache("sessionStorage", CACHE_KEY, data);
    }
    render(data, widget, count, list);
  } catch {
    // Leave the widget hidden when its information is unavailable.
  }
}

initializeWidget();
