const ERRORS = {
  empty: "Type a name first.",
  long: "That name is too long.",
  duplicate: "That name is already on the list. Add a last name so the two links stay apart.",
  locked: "Someone has already torn their parcel, so the list is locked.",
  self: "A person cannot be kept apart from themselves.",
  pair: "Choose two different people.",
  impossible: "Keeping those two apart leaves no fair draw. Add another person, or choose a different pair.",
  "need-two": "Add at least two people before opening the draw.",
  unsolvable: "This list cannot be drawn fairly. Remove a rule and try again.",
  missing: "That person is no longer on the list.",
  "remove-breaks": "Removing that person leaves no fair draw. Remove a rule first.",
  "missing-gathering": "This gathering is gone.",
  closed: "The organizer has not opened the draw yet.",
  stuck: "No legal name is left. Ask the organizer.",
};

export function errorText(code) {
  return ERRORS[code] ?? "";
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function page({ title, body, scripts = [] }) {
  const scriptTags = scripts.map((src) => `<script src="${src}"></script>`).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#9D1C28">
  <title>${esc(title)}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
  <script src="/boot.js"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to the drawing</a>
  ${body}
  ${scriptTags}
</body>
</html>`;
}

function bar({ gathering, person, home, heading = false }) {
  const mark = home
    ? `<a class="mark" href="/">Secret Santa</a>`
    : `<p class="mark">Secret Santa</p>`;
  const title = gathering
    ? heading
      ? `<h1 class="show">${esc(gathering)}</h1>`
      : `<p class="show">${esc(gathering)}</p>`
    : "";
  const whose = person ? `<p class="whose">For ${esc(person)}</p>` : "";
  return `<header class="bar">${mark}${title}${whose}</header>`;
}

function problem(code) {
  const text = errorText(code);
  if (!text) return "";
  return `<p class="problem" role="alert">${esc(text)}</p>`;
}

export function homePage({ local, gatherings, error }) {
  const list = local
    ? `<section class="local">
        <h2>On this computer</h2>
        ${
          gatherings.length
            ? `<ul class="local-list">${gatherings
                .map(
                  (gathering) =>
                    `<li class="row"><span class="who">${esc(gathering.name)}</span><a class="btn" href="/g/${esc(gathering.organizer_token)}">Open</a></li>`,
                )
                .join("")}</ul>`
            : `<p>None yet. The one you start will be kept in a file on this machine.</p>`
        }
      </section>`
    : "";
  return page({
    title: "Secret Santa",
    body: `${bar({ home: false })}
    <main id="main" class="home">
      <h1>Start a gathering</h1>
      <p class="lede">It runs on this computer. Each person tears open their own parcel and sees one name. You never see who they drew.</p>
      <form method="post" action="/gatherings">
        <label for="gathering-name">Name the gathering</label>
        <div class="add">
          <input id="gathering-name" name="name" maxlength="60" required autocomplete="off" placeholder="Family draw">
          <button type="submit">Start</button>
        </div>
        ${problem(error)}
      </form>
      ${list}
    </main>`,
  });
}

function statusLine(people) {
  if (!people.length) return "Add everyone who is in it. Two people is the smallest draw.";
  const torn = people.filter((person) => person.torn).length;
  const left = people.length - torn;
  if (torn === 0) return "No one has torn a parcel yet.";
  if (left === 0) return "Everyone has torn their parcel.";
  const sealed = left === 1 ? "1 still sealed" : `${left} still sealed`;
  const done = torn === 1 ? "1 has torn theirs" : `${torn} have torn theirs`;
  return `${sealed}. ${done}.`;
}

export function organizerPage({ view, error, local }) {
  const base = `/g/${encodeURIComponent(view.token)}`;
  const locked = view.locked;
  const rows = view.people
    .map((person) => {
      const remove = locked
        ? ""
        : `<form method="post" action="${base}/people/remove">
            <input type="hidden" name="id" value="${person.id}">
            <button class="text" type="submit">Remove</button>
          </form>`;
      const state = person.torn ? `<span class="state">Torn</span>` : "";
      return `<li class="row">
        <span class="who">${esc(person.name)}</span>
        <span class="actions">${state}${remove}<button type="button" class="btn" data-copy="/p/${esc(person.token)}">Copy link</button></span>
      </li>`;
    })
    .join("");
  const options = view.people
    .map((person) => `<option value="${person.id}">${esc(person.name)}</option>`)
    .join("");
  const rules =
    view.people.length >= 2
      ? `<form class="apart" method="post" action="${base}/rules">
          <label for="person-a">Keep apart</label>
          <div class="apart-row">
            <select id="person-a" name="a" required ${locked ? "disabled" : ""}>
              <option value="">Choose</option>
              ${options}
            </select>
            <span>and</span>
            <label class="sr" for="person-b">and</label>
            <select id="person-b" name="b" required ${locked ? "disabled" : ""}>
              <option value="">Choose</option>
              ${options}
            </select>
            <button type="submit" ${locked ? "disabled" : ""}>Save rule</button>
          </div>
        </form>`
      : `<p>Add at least two people before you keep anyone apart.</p>`;
  const pairLine = view.pairs.length
    ? `<p class="pairs">Do not match: ${view.pairs
        .map((pair, index) => {
          const id = `rule-${index}`;
          return `${esc(pair.left)} and ${esc(pair.right)}${
            locked
              ? ""
              : ` <form id="${id}" method="post" action="${base}/rules/remove"><input type="hidden" name="pair" value="${esc(pair.pairKey)}"></form><button class="text" type="submit" form="${id}">Remove</button>`
          }`;
        })
        .join(" · ")}</p>`
    : `<p class="pairs">Do not match: nobody. Anyone may draw anyone else, except themselves.</p>`;
  const warning = local
    ? `<p class="warn" role="status">These links only work on this computer. Open this page from your tunnel address, then copy them.</p>`
    : "";
  const sealAction =
    view.opened || view.people.length < 2
      ? ""
      : `<form method="post" action="${base}/open">
        <button class="open" type="submit">Open the draw</button>
      </form>
      <p>After this, each link can tear the parcel. You can still change the list until the first person tears it.</p>`;
  return page({
    title: `${view.name} · Secret Santa`,
    scripts: ["/desk.js"],
    body: `${bar({ gathering: view.name, home: true, heading: true })}
    ${warning}
    <div class="desk">
      <main id="main" class="list">
        <p class="status">${esc(statusLine(view.people))}</p>
        <form class="add" method="post" action="${base}/people">
          <label class="sr" for="person-name">Add a name</label>
          <input id="person-name" name="name" maxlength="40" required autocomplete="off" placeholder="Add a name" ${locked ? "disabled" : ""}>
          <button type="submit" ${locked ? "disabled" : ""}>Add</button>
        </form>
        ${problem(error)}
        ${
          view.people.length
            ? `<ol class="names">${rows}</ol>`
            : `<p class="empty">The list is empty.</p>`
        }
        ${pairLine}
        ${view.people.length ? `<button type="button" class="ghost" data-copy-all>Copy every link</button>` : ""}
        ${rules}
        <p class="danger"><a href="${base}/delete">Delete this gathering</a></p>
      </main>
      <aside class="seal">
        <h2>What they open</h2>
        <p>A sealed parcel. The tear is theirs. This screen never shows the name inside.</p>
        ${sealAction}
        <div class="tear-note">The name stays on the inside until they tear it.</div>
      </aside>
    </div>`,
  });
}

export function deletePage({ name, token }) {
  const base = `/g/${encodeURIComponent(token)}`;
  return page({
    title: `Delete ${name} · Secret Santa`,
    body: `${bar({ gathering: name, home: true })}
    <main id="main" class="home">
      <h1>Delete this gathering?</h1>
      <p class="lede">The names, the rules, and every parcel link for ${esc(name)} will be removed from this computer. This cannot be undone.</p>
      <form method="post" action="${base}/delete" class="confirm">
        <button type="submit">Delete it</button>
        <a class="btn ghost" href="${base}">Keep it</a>
      </form>
    </main>`,
  });
}

export function parcelPage({ view, fresh, error }) {
  const freshClass = fresh ? " is-fresh" : "";
  if (!view.opened || (!view.torn && !fresh)) {
    const sealed = !view.opened;
    return page({
      title: `${view.person} · Secret Santa`,
      scripts: sealed ? [] : ["/tear.js"],
      body: `${bar({ gathering: view.gathering, person: view.person })}
      <main id="main" class="stage">
        ${problem(error)}
        <article class="parcel" data-state="${sealed ? "closed" : "ready"}">
          <div class="under" aria-live="polite">
            <p id="match" class="match" tabindex="-1" hidden></p>
            <p id="back" class="back" hidden>You are buying for this person. Only this page shows the name. Come back to this link any time.</p>
          </div>
          <div class="paper">
            <div>
              <h1>${esc(view.person)}</h1>
              <p>${
                sealed
                  ? "This parcel is still sealed. The organizer has not opened the draw. Keep the link."
                  : "Tear the paper downward. The name underneath is the person you are buying for."
              }</p>
            </div>
            ${
              sealed
                ? ""
                : `<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" width="36" height="36"><path d="M5 8l7 8 7-8" fill="none" stroke="#241C16" stroke-width="2"/></svg>`
            }
          </div>
        </article>
        ${
          sealed
            ? ""
            : `<form id="draw-form" method="post" action="/p/${encodeURIComponent(view.token)}/draw">
                <button type="submit">Tear it open</button>
              </form>
              <button type="button" id="replay" hidden>Watch the tear again</button>
              <p id="tear-problem" class="problem" hidden></p>`
        }
      </main>`,
    });
  }
  return page({
    title: `${view.person} · Secret Santa`,
    scripts: ["/tear.js"],
    body: `${bar({ gathering: view.gathering, person: view.person })}
    <main id="main" class="stage">
        ${problem(error)}
      <article class="parcel is-open${freshClass}" data-state="open">
        <div class="under">
          <h1 id="match" class="match" tabindex="-1">${esc(view.match)}</h1>
          <p id="back" class="back">You are buying for this person. Only this page shows the name. Come back to this link any time.</p>
        </div>
        <div class="paper is-torn" aria-hidden="true">
          <div>
            <h1>${esc(view.person)}</h1>
            <p>Torn</p>
          </div>
        </div>
      </article>
      <button type="button" id="replay">Watch the tear again</button>
    </main>`,
  });
}

export function missingPage() {
  return page({
    title: "Link not found · Secret Santa",
    body: `${bar({})}
    <main id="main" class="home">
      <h1>This link does not match anyone</h1>
      <p class="lede">Ask the organizer to copy it again. Nothing on this page can show a name.</p>
    </main>`,
  });
}
