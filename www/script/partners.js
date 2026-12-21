/**
 * @param {!HTMLElement} card
 * @return {!Promise<void>}
 */
async function updatePartner(card) {
  try {
    const invite = encodeURIComponent(card.dataset.invite);
    const response = await fetch(
        `https://discord.com/api/v10/invites/${invite}?with_counts=true`);
    if (!response.ok) {
      return;
    }
    const data = await response.json();
    const guild = data.guild;
    if (!guild) {
      return;
    }

    card.querySelector('.partner-title').textContent = guild.name;
    if (guild.icon) {
      card.querySelector('.partner-icon').src =
          `https://cdn.discordapp.com/icons/${guild.id}/` +
          `${guild.icon}.png?size=128`;
    }
    card.querySelector('.partner-meta').textContent =
        `${data.approximate_presence_count} online · ` +
        `${data.approximate_member_count} members`;
  } catch {
    // Keep the static partner details if Discord is unavailable.
  }
}

document.querySelectorAll('[data-invite]').forEach(updatePartner);
