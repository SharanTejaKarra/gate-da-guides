/* Shared behaviour: course nav, on-page contents, question tracking (saved in this browser). */
(function(){
  const C = window.GUIDE_CHAPTERS || [];
  const here = document.body.dataset.ch;          // chapter id of this page, e.g. "ch01"
  const root = document.body.dataset.root || "../";
  const KEY = "mlguide.q";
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

/* Math: KaTeX auto-render (files vendored in assets/katex, works offline). Delimiters: \( \) inline, \[ \] display. */
(function(){
  function go(){ if (window.renderMathInElement) renderMathInElement(document.body,{delimiters:[{left:"\\[",right:"\\]",display:true},{left:"\\(",right:"\\)",display:false}],throwOnError:false,trust:false}); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();

/* Revision sheet: "My lines", saved in this browser (localStorage), printed with the sheet. */
(function(){
  const box = document.getElementById("my-lines"); if (!box) return;
  const KEY = "mlguide.mylines";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ return []; } };
  const save = v => localStorage.setItem(KEY, JSON.stringify(v));
  const esc = t => t.replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  box.innerHTML = `<div class="box yellow mylines"><span class="tag">My lines</span>
    <p class="hint">One line each time you miss a question: the result, condition or trap you didn't have. Saved in this browser; printed with the sheet.</p>
    <ol class="ml-list"></ol>
    <form class="ml-add"><input type="text" placeholder="e.g. LOOCV on n points = n fits; k-fold = k fits" aria-label="New line"><button type="submit">Add</button><button type="button" class="ml-copy">Copy all</button></form></div>`;
  const list = box.querySelector(".ml-list"), input = box.querySelector("input");
  function render(){
    const v = load();
    list.innerHTML = v.length ? v.map((t,i)=>`<li><span>${esc(t)}</span> <button class="ml-del" data-i="${i}" title="Delete">×</button></li>`).join("") : '<li class="empty">Nothing yet.</li>';
    list.querySelectorAll(".ml-del").forEach(b => b.onclick = () => { const v = load(); v.splice(+b.dataset.i,1); save(v); render(); });
  }
  box.querySelector(".ml-add").onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; const v = load(); v.push(t); save(v); input.value=""; render(); };
  box.querySelector(".ml-copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(load().map(t=>"- "+t).join("\n")); };
  render();
})();
