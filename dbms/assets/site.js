/* Shared behaviour: course nav, on-page contents, question tracking (saved in this browser). */
(function(){
  const C = window.GUIDE_CHAPTERS || [];
  const here = document.body.dataset.ch;          // chapter id of this page, e.g. "ch01"
  const root = document.body.dataset.root || "../";
  const KEY = "dbmsguide.q";
  const store = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ return {}; } };
  const save = s => localStorage.setItem(KEY, JSON.stringify(s));

  // ---- course nav + on-page contents ----
  const side = document.querySelector(".side");
  if (side) {
    let h = '<h4>Course</h4><ol>';
    for (const c of C) h += `<li><a href="${root}ch/${c.file}" class="${c.id===here?'here':''}">${c.n}. ${c.title}</a></li>`;
    h += '</ol>';
    const heads = [...document.querySelectorAll("main h2[id], main h3[id]")];
    if (heads.length) {
      h += '<h4>On this page</h4><div class="toc">';
      for (const el of heads) h += `<a href="#${el.id}" class="${el.tagName==='H3'?'lvl3':''}" data-for="${el.id}">${el.dataset.short || el.textContent}</a>`;
      h += '</div>';
    }
    side.innerHTML = h;
    const links = new Map([...side.querySelectorAll(".toc a")].map(a => [a.dataset.for, a]));
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) {
        links.forEach(a => a.classList.remove("active"));
        const a = links.get(e.target.id); if (a) a.classList.add("active");
      }
    }, {rootMargin:"-15% 0px -75% 0px"});
    heads.forEach(el => io.observe(el));
  }

  // ---- question tracking ----
  const s = store();
  document.querySelectorAll(".q[id]").forEach(q => {
    const t = document.createElement("div"); t.className = "track";
    for (const [k, label] of [["got","got it"],["miss","missed"],["again","revisit"]]) {
      const b = document.createElement("button"); b.dataset.s = k; b.textContent = label;
      if (s[q.id]?.s === k) b.classList.add("on");
      b.onclick = () => {
        const st = store(); const on = st[q.id]?.s === k;
        if (on) delete st[q.id];
        else st[q.id] = { s:k, ch:here, title:(q.dataset.title || q.id), at:Date.now() };
        save(st);
        t.querySelectorAll("button").forEach(x => x.classList.toggle("on", !on && x.dataset.s === k));
      };
      t.appendChild(b);
    }
    q.appendChild(t);
  });

  // ---- home: per-chapter progress ----
  document.querySelectorAll("[data-prog]").forEach(el => {
    const id = el.dataset.prog, st = store();
    const v = Object.values(st).filter(x => x.ch === id);
    if (v.length) el.textContent = `${v.filter(x=>x.s==="got").length} got · ${v.filter(x=>x.s==="miss").length} missed · ${v.filter(x=>x.s==="again").length} to revisit`;
  });

  // ---- revisit page ----
  const rv = document.getElementById("revisit-list");
  if (rv) {
    const st = store(); const rows = Object.entries(st).filter(([,x]) => x.s !== "got").sort((a,b)=>b[1].at-a[1].at);
    if (!rows.length) rv.innerHTML = "<p>Nothing marked yet. Mark questions as <em>missed</em> or <em>revisit</em> and they show up here.</p>";
    else rv.innerHTML = rows.map(([id,x]) => {
      const c = C.find(c => c.id === x.ch);
      return `<div class="thread"><span class="tag">${x.s==="miss"?"missed":"revisit"}</span> <a class="xref" href="${root}ch/${c?c.qfile||c.file:''}#${id}">${x.title}</a> <small>— ${c?c.title:''}</small></div>`;
    }).join("");
  }
})();
