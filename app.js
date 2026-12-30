"use strict";
(() => {
  const {tools, run, fold, groups} = globalThis.GonChu;
  const el = id => document.getElementById(id);
  const input = el("source"), output = el("result"), search = el("query"), mobile = el("mobile");
  const optionInput = el("value"), settings = new Map();
  let active = tools.find(t => t.id === location.hash.slice(1)) || tools[0];
  let previous = null, raw = "", revision = 0, timer;
  const limit = 2 * 1024 * 1024;
  const normalize = text => fold(text).toLowerCase().trim();
  function status(message, error = false) {
    el("status").textContent = message;
    el("status").classList.toggle("error", error);
  }
  const count = text => [...text].length.toLocaleString("vi") + " ký tự";
  function refresh() {
    clearTimeout(timer);
    revision++;
    status("");
    raw = "";
    try {
      if (input.value) {
        if (input.value.length > limit || new Blob([input.value]).size > limit)
          throw new Error("Nội dung vượt quá 2 MiB. Hãy chia thành các phần nhỏ hơn.");
        raw = run(active.id, input.value, active.option ? optionInput.value : undefined);
        if (!raw) status("Không tìm thấy nội dung phù hợp.");
      }
    } catch (error) {
      status(error.message, true);
    }
    output.value = raw;
    el("in-count").textContent = count(input.value);
    el("out-count").textContent = count(output.value);
    for (const id of ["copy", "download", "reuse"]) el(id).disabled = !raw;
    el("clear").disabled = !input.value;
    el("undo").disabled = !previous;
  }
  function choose(tool) {
    active = tool;
    const option = tool.option;
    el("options").hidden = !option;
    if (option) {
      el("option-name").textContent = option.label;
      el("range").textContent = "Từ " + option.min.toLocaleString("vi") + " đến " + option.max.toLocaleString("vi");
      optionInput.min = String(option.min);
      optionInput.max = String(option.max);
      optionInput.value = settings.get(tool.id) ?? String(option.value);
    }
    mobile.value = tool.id;
    document.title = tool.name + " · Gọn Chữ";
    el("heading").textContent = tool.name;
    el("category").textContent = tool.group;
    el("description").textContent = tool.desc;
    el("extension").textContent = "." + tool.ext;
    el("counter").textContent = String(tools.indexOf(tool) + 1).padStart(2, "0") + " / " + tools.length;
    for (const b of el("tools").querySelectorAll("button"))
      b.setAttribute("aria-current", String(b.value === active.id));
    refresh();
  }
  function replace(value) {
    previous = {text: input.value, tool: active, value: optionInput.value};
    input.value = value;
    refresh();
  }
  function drawList() {
    const q = normalize(search.value);
    const nav = el("tools");
    nav.replaceChildren();
    for (const group of groups) {
      const list = tools.filter(t => t.group === group && normalize([t.name, t.id, t.group].join(" ")).includes(q));
      if (!list.length) continue;
      const title = document.createElement("h2");
      title.textContent = group;
      nav.append(title);
      for (const tool of list) {
        const button = document.createElement("button");
        button.textContent = tool.name;
        button.value = tool.id;
        button.setAttribute("aria-current", String(active.id === tool.id));
        button.addEventListener("click", () => choose(tool));
        nav.append(button);
      }
    }
    if (!nav.childElementCount) {
      const notice = document.createElement("p");
      notice.textContent = "Không có công cụ phù hợp.";
      nav.append(notice);
    }
  }
  for (const g of groups) {
    const items = document.createElement("optgroup");
    items.label = g;
    for (const tool of tools.filter(t => t.group === g)) items.append(new Option(tool.name, tool.id));
    mobile.append(items);
  }
  mobile.onchange = () => choose(tools.find(t => t.id === mobile.value));
  search.oninput = drawList;
  document.addEventListener("keydown", e => {
    if (e.key !== "/" || e.altKey || e.ctrlKey || e.metaKey || !search.offsetWidth ||
        /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    e.preventDefault();
    search.focus();
  });
  input.oninput = () => {
    revision++;
    clearTimeout(timer);
    if (input.value.length < 30000) return refresh();
    output.value = "";
    raw = "";
    for (const id of ["copy","download","reuse"]) el(id).disabled = true;
    status("Đang xử lý…");
    timer = setTimeout(refresh, 180);
  };
  optionInput.oninput = () => {
    settings.set(active.id, optionInput.value);
    input.oninput();
  };
  el("reset").onclick = () => {
    optionInput.value = String(active.option.value);
    optionInput.oninput();
  };
  el("sample").onclick = () => replace(active.example);
  el("clear").onclick = () => { replace(""); input.focus(); };
  el("reuse").onclick = () => { if (raw) replace(raw); };
  el("undo").onclick = () => {
    if (!previous) return;
    const state = previous;
    previous = null;
    input.value = state.text;
    if (state.tool.option) settings.set(state.tool.id, state.value);
    choose(state.tool);
  };
  el("open").onclick = () => el("file").click();
  el("file").onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    if (file.size > limit) return status("Tệp vượt quá giới hạn 2 MiB.", true);
    const ticket = ++revision;
    try {
      const text = new TextDecoder("utf-8", {fatal:true}).decode(await file.arrayBuffer());
      if (text.includes("\0")) throw new Error("Binary");
      if (ticket === revision) replace(text);
    } catch {
      if (ticket === revision) status("Không đọc được tệp. Hãy chọn tệp văn bản UTF-8.", true);
    }
  };
  el("copy").onclick = async () => {
    if (!raw) return;
    try {
      await navigator.clipboard.writeText(raw);
      status("Đã sao chép kết quả.");
    } catch {
      output.focus();
      output.select();
      status("Kết quả đã được chọn. Nhấn Ctrl+C hoặc ⌘C để sao chép.");
    }
  };
  el("download").onclick = () => {
    if (!raw) return;
    const url = URL.createObjectURL(new Blob([raw], {type:"text/plain;charset=utf-8"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = "gon-chu-" + active.id + "." + active.ext;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  el("total").textContent = tools.length + " công cụ · Mã nguồn mở MIT";
  drawList();
  choose(active);
})();
