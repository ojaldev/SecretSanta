async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    document.body.append(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  }
}

function flash(button, next) {
  const previous = button.textContent;
  button.textContent = next;
  window.setTimeout(() => {
    button.textContent = previous;
  }, 1600);
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const url = new URL(button.dataset.copy, location.origin).href;
    const ok = await copyText(url);
    flash(button, ok ? "Copied" : "Copy failed");
  });
});

const every = document.querySelector("[data-copy-all]");
if (every) {
  every.addEventListener("click", async () => {
    const lines = [...document.querySelectorAll("[data-copy]")].map((button) => {
      const name = button.closest(".row")?.querySelector(".who")?.textContent?.trim() ?? "Link";
      return `${name}\n${new URL(button.dataset.copy, location.origin).href}`;
    });
    const ok = await copyText(lines.join("\n\n"));
    flash(every, ok ? "Copied" : "Copy failed");
  });
}
