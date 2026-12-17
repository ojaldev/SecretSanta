const parcel = document.querySelector(".parcel");
const paper = document.querySelector(".paper");
const form = document.querySelector("#draw-form");
if (!parcel || !paper) {
  // A sealed or unknown link has nothing to tear.
} else {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let startY = 0;
  let drag = 0;
  let dragging = false;
  let busy = false;

  function settleOpen() {
    paper.style.transition = "transform 700ms cubic-bezier(0.16, 1, 0.3, 1)";
    paper.classList.add("is-torn");
    parcel.classList.remove("is-fresh");
    paper.style.transform = "translateY(72%) rotate(3deg)";
    parcel.dataset.state = "open";
    parcel.classList.add("is-open");
  }

  function revealInk() {
    for (const node of parcel.querySelectorAll(".match, .back")) node.style.opacity = "1";
  }

  function showMatch(name) {
    const match = document.querySelector("#match");
    const back = document.querySelector("#back");
    if (match) {
      match.textContent = name;
      match.hidden = false;
    }
    if (back) back.hidden = false;
    revealInk();
    paper.setAttribute("aria-hidden", "true");
    const caption = paper.querySelector("p");
    if (caption) caption.textContent = "Torn";
    if (match) match.focus();
  }

  async function commitTear() {
    if (busy) return;
    if (parcel.dataset.state === "open") {
      settleOpen();
      return;
    }
    busy = true;
    const button = form?.querySelector("button");
    if (button) button.disabled = true;
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { accept: "application/json", "x-santa": "1" },
      });
      const body = await response.json();
      if (!response.ok || !body.name) {
        throw new Error(body.error || "stuck");
      }
      showMatch(body.name);
      if (reduce) {
        paper.classList.add("is-torn");
        paper.style.transform = "translateY(72%) rotate(3deg)";
        parcel.dataset.state = "open";
        parcel.classList.add("is-open");
      } else {
        settleOpen();
      }
      if (button) {
        button.hidden = true;
      }
      const replay = document.querySelector("#replay");
      if (replay && !reduce) replay.hidden = false;
    } catch {
      paper.style.transition = "transform 500ms cubic-bezier(0.16, 1, 0.3, 1)";
      paper.style.transform = "translateY(0)";
      paper.classList.remove("is-torn");
      const problem = document.querySelector("#tear-problem");
      if (problem) {
        problem.hidden = false;
        problem.textContent = "The tear did not take. Check the connection and try again.";
      }
      if (button) button.disabled = false;
    } finally {
      busy = false;
      drag = 0;
    }
  }

  if (parcel.dataset.state === "ready" && form && !reduce) {
    paper.addEventListener("pointerdown", (event) => {
      if (busy || event.button !== 0) return;
      dragging = true;
      startY = event.clientY;
      paper.setPointerCapture(event.pointerId);
      paper.style.transition = "none";
      paper.classList.add("is-torn");
    });
    paper.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      drag = Math.max(0, event.clientY - startY);
      const tilt = Math.min(drag / 90, 4);
      paper.style.transform = `translateY(${drag}px) rotate(${tilt}deg)`;
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      const limit = Math.max(120, parcel.getBoundingClientRect().height * 0.28);
      if (drag >= limit) commitTear();
      else {
        paper.style.transition = "transform 500ms cubic-bezier(0.16, 1, 0.3, 1)";
        paper.style.transform = "translateY(0) rotate(0)";
        window.setTimeout(() => {
          if (!dragging && parcel.dataset.state === "ready") paper.classList.remove("is-torn");
        }, 500);
      }
    };
    paper.addEventListener("pointerup", release);
    paper.addEventListener("pointercancel", release);
  }

  if (form && parcel.dataset.state === "ready") {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (reduce) {
        commitTear();
        return;
      }
      paper.style.transition = "transform 700ms cubic-bezier(0.16, 1, 0.3, 1)";
      paper.classList.add("is-torn");
      paper.style.transform = `translateY(${parcel.getBoundingClientRect().height * 0.45}px) rotate(4deg)`;
      commitTear();
    });
  }

  const replay = document.querySelector("#replay");
  if (replay && !reduce) {
    replay.addEventListener("click", () => {
      paper.style.transition = "none";
      paper.style.transform = "translateY(0) rotate(0)";
      paper.classList.remove("is-torn");
      for (const node of parcel.querySelectorAll(".match, .back")) node.style.opacity = "0";
      paper.getBoundingClientRect();
      window.setTimeout(() => {
        settleOpen();
        revealInk();
      }, 40);
    });
  }

  if (parcel.dataset.state === "open" && parcel.classList.contains("is-fresh") && !reduce) {
    window.setTimeout(() => {
      settleOpen();
      revealInk();
    }, 350);
  }
}
