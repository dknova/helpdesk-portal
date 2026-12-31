(() => {
  const $ = (s) => document.querySelector(s),
    el = (tag, text, cls) => {
      const n = document.createElement(tag);
      n.textContent = text || "";
      if (cls) n.className = cls;
      return n;
    };
  const STEPS = [
    ["Ticket Submitted", "Your support request has been received."],
    ["Assigned to Support", "A support specialist has been assigned."],
    ["Under Investigation", "The team is working on a solution."],
    ["Resolution Provided", "A solution or response has been shared."],
    ["Ticket Closed", "The request is marked as resolved."],
  ];
  const mk = (id, subject, step, priority, agent, day) => ({
    id,
    subject,
    step,
    priority,
    agent,
    created: day,
    updated: day,
  });
  let data = {
    mine: [],
    tickets: [
      mk(
        1248,
        "Cannot sign in to portal",
        2,
        "High",
        "Asha Rao",
        "28 Dec 2026",
      ),
      mk(
        1247,
        "Invoice shows wrong amount",
        1,
        "Medium",
        "Imran Khan",
        "27 Dec 2026",
      ),
      mk(
        1243,
        "Email not syncing on phone",
        3,
        "Low",
        "Neha Iyer",
        "24 Dec 2026",
      ),
    ],
  };
  try {
    const v = JSON.parse(localStorage.getItem("helpdesk"));
    if (v && Array.isArray(v.tickets)) data = v;
  } catch (e) {}
  let sel = data.tickets[0].id;
  function draw() {
    const n = data.mine.length;
    const open = 32 + n;
    $("#total").textContent = 248 + n;
    $("#split").replaceChildren(
      ...[
        ["Open", open, "open"],
        ["In progress", 18, "prog"],
        ["Resolved", 198, "done"],
      ].map(([a, b, k]) => {
        const d = el("div", a, k);
        d.prepend(el("strong", b));
        d.append(el("small", `${Math.round((b / (248 + n)) * 100)}%`));
        d.style.flexGrow = b;
        return d;
      }),
    );
    const row = (t) => {
      const b = el("button", "", "row"),
        a = el("span", t.subject);
      b.type = "button";
      a.append(el("small", `HD-${t.id} · ${t.agent} · ${STEPS[t.step][0]}`));
      b.append(a, el("b", t.priority, t.priority));
      b.style.setProperty("--p", ((t.step + 1) / STEPS.length) * 100 + "%");
      b.setAttribute("aria-pressed", t.id === sel);
      b.onclick = () => {
        sel = t.id;
        draw();
        if (!$("#list").closest(".ttrack.on")) $("#track").scrollIntoView();
      };
      return b;
    };
    const stub = (t) => {
      const b = el("button", "", "notch"),
        s = el("span", "", "stub"),
        m = el("span", "", "body"),
        route = el("span", "", "route"),
        w = el("span", "", "pass");
      b.type = "button";
      s.append(
        el("small", "HD"),
        el("strong", t.id),
        el("em", t.priority, t.priority),
      );
      STEPS.forEach((_, i) =>
        route.append(
          el("i", "", i < t.step ? "past" : i === t.step ? "here" : ""),
        ),
      );
      m.append(
        el("b", t.subject),
        route,
        el("span", STEPS[t.step][0]),
        el("small", `${t.agent}, updated ${t.updated}`),
      );
      b.append(s, m);
      b.onclick = () => {
        sel = t.id;
        draw();
        $("#track").scrollIntoView();
      };
      w.append(b);
      return w;
    };
    const all = data.tickets,
      urgent = all.filter(
        (t) => t.step < 3 && (t.priority === "High" || t.priority === "Urgent"),
      ).length;
    $("#kpis").replaceChildren(
      ...[
        [
          "Resolution rate",
          Math.round((198 / (248 + n)) * 100) + "%",
          "of all tickets",
        ],
        ["Still active", open + 18, "open or in progress"],
        ["High priority", urgent, "awaiting a fix"],
        ["Your requests", data.mine.length, "saved in this browser"],
      ].map(([a, b, c]) => {
        const d = el("div");
        d.append(el("span", a), el("strong", String(b)), el("small", c));
        return d;
      }),
    );
    $("#prio").replaceChildren(
      ...["Urgent", "High", "Medium", "Low"].map((p) => {
        const c = all.filter((t) => t.priority === p).length,
          li = el("li", "", p);
        li.textContent = "";
        li.append(el("span", p), el("i"), el("b", String(c)));
        li.querySelector("i").style.setProperty(
          "--w",
          (c / all.length) * 100 + "%",
        );
        return li;
      }),
    );
    $("#team").replaceChildren(
      ...[...new Set(all.map((t) => t.agent))].slice(0, 5).map((a) => {
        const mine = all.filter((t) => t.agent === a),
          li = el("li"),
          who = el("span");
        who.append(
          el("b", a),
          el(
            "small",
            mine
              .slice(0, 3)
              .map((t) => "HD-" + t.id)
              .join(", "),
          ),
        );
        li.append(
          el(
            "em",
            a
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2),
          ),
          who,
          el("strong", mine.length),
        );
        return li;
      }),
    );
    $("#recent").replaceChildren(...data.tickets.slice(0, 3).map(stub));
    const q = $("#find").value.trim().toLowerCase(),
      found = data.tickets.filter((t) =>
        `hd-${t.id} ${t.subject}`.toLowerCase().includes(q),
      );
    $("#list").replaceChildren(
      ...(found.length
        ? found.map(row)
        : [el("p", "No tickets found. Check the ID or subject.")]),
    );
    const t = found.find((t) => t.id === sel) || found[0],
      box = $("#detail");
    box.replaceChildren();
    if (!t) {
      box.append(el("p", "Nothing to show yet."));
      return;
    }
    const head = el("div", "", "thead"),
      meta = el("dl", "", "meta");
    head.append(
      el("small", `HD-${t.id}`),
      el("h3", t.subject),
      el("b", STEPS[t.step][0]),
    );
    [
      ["Priority", t.priority],
      ["Agent", t.agent],
      ["Created", t.created],
      ["Last updated", t.updated],
      ...(t.files && t.files.length
        ? [["Attachments", t.files.join(", ")]]
        : []),
    ].forEach(([k, v]) => {
      const d = el("div");
      d.append(el("dt", k), el("dd", v));
      meta.append(d);
    });
    const ol = el("ol", "", "timeline");
    STEPS.forEach(([a, b], i) => {
      const li = el(
        "li",
        "",
        i < t.step ? "done" : i === t.step ? "done now" : "",
      );
      li.append(el("b", a), el("span", b));
      ol.append(li);
    });
    box.append(head, meta, ol);
  }
  $("#find").oninput = draw;
  $("#form").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (!f.get("subject").trim() || !f.get("desc").trim()) {
      $("#msg").textContent = "Add a subject and a description.";
      return;
    }
    const id = Math.max(...data.tickets.map((t) => t.id)) + 1,
      day = new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    data.tickets.unshift(
      mk(id, f.get("subject").trim(), 0, f.get("priority"), "Unassigned", day),
    );
    data.tickets[0].files = f
      .getAll("file")
      .map((x) => x.name)
      .filter(Boolean);
    data.mine.push(id);
    sel = id;
    try {
      localStorage.setItem("helpdesk", JSON.stringify(data));
    } catch (x) {}
    e.target.reset();
    $("#find").value = "";
    draw();
    $("#msg").textContent =
      `Your support request has been submitted successfully. Your ticket ID is HD-${id} and is ready for tracking.`;
  };
  const ARTICLES = [
    {
      t: "How to Create and Track a Support Ticket",
      c: "General Help",
      col: "#2563eb",
      m: 3,
      i: "A clear request reaches the right team sooner. Here is how to raise one and follow it.",
      s: [
        [
          "Open Submit Ticket",
          "Enter your name, email and a short subject that names the problem.",
        ],
        ["Route it", "Choose a department, issue category and priority."],
        [
          "Describe what happened",
          "Say what you expected, what you saw and when it started.",
        ],
        [
          "Keep your ticket ID",
          "It appears after you submit, for example HD-1249.",
        ],
        [
          "Follow progress",
          "Search the ID under Track Ticket to see the status and agent.",
        ],
      ],
      tip: "One problem per ticket is easier to assign and resolve.",
    },
    {
      t: "How to Reset Your Account Password",
      c: "Account & Access",
      col: "#7c3aed",
      m: 2,
      i: "Locked out or forgotten your password? Try these steps first.",
      s: [
        ["Go to the sign-in page", "Select “Forgot password”."],
        [
          "Enter your account email",
          "Use the address your account was created with.",
        ],
        [
          "Check your inbox",
          "Open the reset link. Look in spam if it is missing.",
        ],
        [
          "Set a strong password",
          "Use a long passphrase that you do not use anywhere else.",
        ],
        ["Sign in again", "Update the saved password on your other devices."],
      ],
      tip: "Support staff should never need your password. Do not put it in a ticket.",
    },
    {
      t: "Troubleshooting Common Technical Issues",
      c: "Technical Support",
      col: "#0e7490",
      m: 3,
      i: "Most everyday faults can be narrowed down in a few minutes.",
      s: [
        [
          "Restart",
          "Close the app fully, or restart the device, and try again.",
        ],
        ["Check the connection", "See whether other websites or apps work."],
        ["Update", "Install pending app and browser updates."],
        [
          "Try another route",
          "Use a private window, another browser or another device.",
        ],
        [
          "Record the error",
          "Copy the exact message and note the time it appeared.",
        ],
      ],
      tip: "Attach a screenshot, after hiding any passwords or personal details.",
    },
    {
      t: "How to Update Your Profile Information",
      c: "System Guides",
      col: "#047857",
      m: 2,
      i: "Accurate contact details mean that replies reach you.",
      s: [
        ["Open account settings", "Sign in and go to your profile."],
        [
          "Edit your details",
          "Check your name, email address and phone number.",
        ],
        ["Save", "Confirm the change before leaving the page."],
        [
          "Verify a new email",
          "If you are sent a confirmation message, open its link.",
        ],
      ],
      tip: "If a field cannot be edited, submit a ticket and say what should change.",
    },
    {
      t: "Understanding Ticket Priority Levels",
      c: "General Help",
      col: "#2563eb",
      m: 2,
      i: "Priority tells the team how much the problem affects work.",
      s: [
        ["Low", "A minor issue or question. You can carry on working."],
        ["Medium", "Your work is affected, but there is a way around it."],
        ["High", "You cannot do an important task."],
        ["Urgent", "Many people are blocked, or there is a security concern."],
      ],
      tip: "Explain the impact in the description, including any deadline.",
    },
    {
      t: "Payments, Invoices and Refunds",
      c: "Billing",
      col: "#b45309",
      m: 2,
      i: "Raise billing questions with the details needed to find the payment.",
      s: [
        ["Find the invoice", "Note its number, date and amount."],
        ["Choose the department", "Submit a ticket to Billing & Payments."],
        [
          "State the problem",
          "For example a wrong amount, a double charge or a refund request.",
        ],
        ["Attach proof", "Add the invoice or receipt."],
      ],
      tip: "Never include full card numbers, security codes or one-time passwords.",
    },
  ];
  let art = 0;
  const search = () => {
    const q = $("#q").value.toLowerCase(),
      m = ARTICLES.filter((a) =>
        [a.t, a.c, a.i, a.tip, ...a.s.flat()]
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    $("#none").hidden = m.length > 0;
    $("#reader").hidden = !m.length;
    const cur = m.includes(ARTICLES[art]) ? ARTICLES[art] : m[0];
    $("#articles").replaceChildren(
      ...m.map((a) => {
        const b = el("button"),
          w = el("span");
        b.type = "button";
        w.append(el("b", a.t), el("small", `${a.c} · ${a.m} min read`));
        b.append(el("em", String(ARTICLES.indexOf(a) + 1)), w);
        b.style.setProperty("--c", a.col);
        b.setAttribute("aria-pressed", a === cur);
        b.onclick = () => {
          art = ARTICLES.indexOf(a);
          search();
          if (innerWidth <= 860 && !$("#articles").closest(".ttrack.on"))
            $("#reader").scrollIntoView();
        };
        return b;
      }),
    );
    if (!cur) return;
    const r = $("#reader"),
      ol = el("ol"),
      tip = el("p", "", "tip"),
      more = el("a", "Still need help? Submit a ticket", "btn");
    r.style.setProperty("--c", cur.col);
    cur.s.forEach(([h, d]) => {
      const li = el("li");
      li.append(el("b", h), el("span", d));
      ol.append(li);
    });
    tip.append(el("b", "Tip: "), el("span", cur.tip));
    more.href = "#submit";
    r.replaceChildren(
      el("small", cur.c),
      el("h3", cur.t),
      el("p", cur.i),
      ol,
      tip,
      more,
    );
  };
  $("#q").oninput = search;
  $("#all").onclick = () => {
    $("#q").value = "";
    art = 0;
    search();
  };
  draw();
  search();

  /* 3D hero */
  const host = $("#stage"),
    cap = $("#caption");
  try {
    const r = HD.createRenderer(host),
      scene = HD.createScene(),
      cam = HD.createCamera();
    HD.addLights(scene, r);
    const p = HD.buildPipeline(scene);
    /* scroll drives the ticket: the pipeline stays pinned until all six stages have shown */
    let track,
      pin,
      cur = null;
    if (
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      innerHeight >= 560
    ) {
      track = el("div", "", "flowtrack");
      pin = el("div", "", "flowpin");
      host.before(track);
      pin.append(host, $("#steps"));
      track.append(pin);
    }
    const scrolled = () => {
      const top = parseFloat(getComputedStyle(pin).top) || 0,
        range = track.offsetHeight - pin.offsetHeight;
      return (
        0.26 +
        Math.min(
          1,
          Math.max(0, (top - track.getBoundingClientRect().top) / range),
        ) *
          5.44
      );
    };
    let now = 0;
    const frame = (t) => {
      now = t;
      if (track) {
        const to = scrolled();
        cur = cur === null ? to : cur + (to - cur) * 0.14;
      }
      const s = HD.update(p, t, cur ?? 0);
      HD.moveCamera(cam, s.x, t);
      if (cap.textContent !== HD.stages[s.stage]) {
        cap.textContent = HD.stages[s.stage];
        cap.dataset.step = s.stage + 1;
        cap.style.setProperty("--f", (s.stage + 1) / 6);
        document
          .querySelectorAll("#steps li")
          .forEach((li, i) => li.classList.toggle("done", i <= s.stage));
      }
      r.render(scene, cam);
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches,
      first = still ? 10 : 0;
    const ro = new ResizeObserver(() => {
      HD.resize(host, r, cam);
      frame(now || first);
    });
    ro.observe(host);
    if (!still) {
      const loop = HD.loop(frame),
        io = new IntersectionObserver(([e]) =>
          e.isIntersecting ? loop.start() : loop.stop(),
        );
      io.observe(host);
      addEventListener("pagehide", (e) => {
        if (!e.persisted) {
          loop.stop();
          io.disconnect();
          ro.disconnect();
          HD.dispose(scene, r);
        }
      });
    }
  } catch (e) {
    console.error(e);
    cap.textContent = "3D view unavailable. The portal still works.";
  }
})();

/* navbar: phone menu and active section */
(() => {
  const b = document.querySelector("#menu"),
    n = document.querySelector("#links");
  const set = (o) => {
    n.classList.toggle("open", o);
    b.setAttribute("aria-expanded", o);
  };
  b.onclick = () => set(!n.classList.contains("open"));
  n.onclick = (e) => {
    if (e.target.closest("a")) set(false);
  };
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") set(false);
  });
  const spy = () => {
    let id = "home";
    document.querySelectorAll("main section").forEach((s) => {
      if (s.getBoundingClientRect().top < innerHeight * 0.35) id = s.id;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4)
      id = "contact";
    n.querySelectorAll("a:not(.btn)").forEach((a) =>
      a.getAttribute("href") === "#" + id
        ? a.setAttribute("aria-current", "true")
        : a.removeAttribute("aria-current"),
    );
  };
  addEventListener("scroll", spy, { passive: true });
  spy();
})();

/* live ticket preview */
(() => {
  const f = document.querySelector("#form");
  const show = () => {
    const d = new FormData(f),
      set = (k, v) => (document.querySelector("#pv-" + k).textContent = v);
    let last = 1248;
    try {
      last = Math.max(
        last,
        ...JSON.parse(localStorage.getItem("helpdesk")).tickets.map(
          (t) => t.id,
        ),
      );
    } catch (e) {}
    set("id", "HD-" + (last + 1));
    set("subject", d.get("subject").trim() || "Your subject appears here");
    ["name", "dept", "cat", "priority"].forEach((k) =>
      set(k, d.get(k).trim() || "Not set"),
    );
  };
  f.addEventListener("input", show);
  f.addEventListener("change", show);
  f.addEventListener("reset", () => setTimeout(show));
  show();
})();

/* show how the ticket looks at each step */
document.querySelectorAll("#steps li").forEach((li, i) => {
  if (!window.HD || !HD.ticketCanvas || i > 5) return;
  const img = new Image();
  img.src = HD.ticketCanvas(i).toDataURL();
  img.alt = `Ticket at this step: ${HD.faces[i][0].toLowerCase()}, ${HD.faces[i][2]}`;
  img.className = "tkt";
  li.append(img);
});

/* contact: weekly availability, using the visitor's own date */
(() => {
  const w = document.querySelector("#week"),
    day = new Date().getDay();
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((d, i) => {
    const li = document.createElement("li");
    li.textContent = d;
    li.className = [i === 6 ? "off" : "", i === (day + 6) % 7 ? "now" : ""]
      .join(" ")
      .trim();
    w.append(li);
  });
  document.querySelector("#today").textContent =
    day === 0
      ? "Today is Sunday, so the team is away. You can still submit a ticket."
      : "Today is a working day for the support team.";
})();