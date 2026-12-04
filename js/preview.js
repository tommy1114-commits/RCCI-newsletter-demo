const variants = {
  a: { label: "A 科學編輯", issue: "designs/concept-a.html?v=research-fulltext", mail: "designs/concept-a.html?view=email&v=research-fulltext" },
  b: { label: "B 機構期刊", issue: "designs/concept-b.html" },
  c: { label: "C 前沿觀察", issue: "designs/concept-c.html" },
  original: { label: "原始設計", issue: "designs/original/website.html", mail: "designs/original.html" },
};
const notes = {
  email: "模擬桌面郵件開信。可回到收件匣再開啟同一期。",
  magazine: "獨立閱讀刊物，可用視窗寬度切換檢視響應式排版。",
  compare: "左側是原始設計，右側是所選的新方案。兩側可獨立捲動。",
};
const device = document.querySelector("#device");
const mail = document.querySelector("#mail");
const mailFrame = document.querySelector("#mail-frame");
const issueFrame = document.querySelector("#issue-frame");
const comparison = document.querySelector("#comparison");
const beforeFrame = document.querySelector("#before-frame");
const afterFrame = document.querySelector("#after-frame");
const subject = document.querySelector("#mail-subject");
const message = document.querySelector("#message");
const inbox = document.querySelector("#inbox");
const modeNote = document.querySelector("#mode-note span");
const openDesign = document.querySelector("#open-design");
const compareTitle = document.querySelector("#compare-title");
const buttons = Array.from(document.querySelectorAll("fieldset button"));
const query = new URLSearchParams(location.search);
const chosen = query.get("design");
let design = "a";
let lastNew = design === "original" ? "a" : design;
let mode = ["email","magazine"].includes(query.get("mode")) ? query.get("mode") : "email";
let size = ["desktop","tablet","mobile"].includes(query.get("device")) ? query.get("device") : "desktop";
let opened = true;
let starred = false;
const inboxRow = document.querySelector("#inbox-open");
const inboxHeading = document.querySelector("#inbox-heading");
const inboxStatus = document.querySelector("#inbox-status");
const mailQuery = document.querySelector("#mail-query");
const star = document.querySelector("#mail-star");
const immersive = query.get("view") === "mail" || query.size === 0;
document.body.classList.toggle("immersive", immersive);
const immersiveLink = document.querySelector("#immersive-mail");
const exitMail = document.querySelector("#exit-mail");
exitMail.hidden = !immersive;
function frameSource(frame, url) {
  if (frame.getAttribute("src") !== url) frame.setAttribute("src", url);
}
function update() {
  const active = variants[design];
  const compared = variants[lastNew];
  device.dataset.mode = mode;
  device.dataset.device = size;
  mail.hidden = mode !== "email";
  issueFrame.hidden = mode !== "magazine";
  comparison.hidden = mode !== "compare";
  message.hidden = !opened;
  inbox.hidden = opened;
  if (mode === "email") frameSource(mailFrame, (active.mail || active.issue) + location.hash);
  if (mode === "magazine") frameSource(issueFrame, active.issue);
  if (mode === "compare") {
    frameSource(beforeFrame, variants.original.issue);
    frameSource(afterFrame, compared.issue);
    compareTitle.textContent = compared.label;
  }
  modeNote.textContent = notes[mode];
  openDesign.href = mode === "compare" ? compared.issue : active.issue;
  immersiveLink.hidden = mode !== "email";
  immersiveLink.href = "mail.html?design=" + design;
  exitMail.href = "index.html?design=" + design;
  subject.textContent = design === "original" ? "RCCI 半年電子報｜2027 年 4 月創刊號" : "RCCI INSIGHTS｜關鍵研究誌・創刊號";
  document.querySelector("#inbox-open span").textContent = subject.textContent;
  for (const button of buttons) {
    const options = button.dataset;
    button.setAttribute("aria-pressed", String(options.design === (mode === "compare" ? lastNew : design) || options.mode === mode || options.device === size));
    button.disabled = mode === "compare" && Boolean(options.device || options.design === "original");
  }
}
for (const button of buttons) {
  button.addEventListener("click", () => {
    const options = button.dataset;
    if (options.design) {
      design = options.design;
      if (design !== "original") lastNew = design;
      opened = true;
    }
    if (options.mode) mode = options.mode;
    if (options.device) size = options.device;
    update();
  });
}
function showInbox(title, matches) {
  opened = false;
  update();
  inboxHeading.textContent = title;
  inboxRow.hidden = !matches;
  inboxStatus.textContent = matches ? "1 封郵件" : "沒有符合的郵件";
  (matches ? inboxRow : inboxHeading).focus();
}
for (const id of ["#back-mail", "#sidebar-inbox"]) {
  document.querySelector(id).addEventListener("click", () => {
    mailQuery.value = "";
    showInbox("收件匣", true);
  });
}
document.querySelector("#starred-inbox").addEventListener("click", () => showInbox("已加星號", starred));
star.addEventListener("click", () => {
  starred = !starred;
  star.setAttribute("aria-pressed", String(starred));
  star.setAttribute("aria-label", starred ? "移除星號" : "加星號");
  star.textContent = starred ? "★" : "☆";
});
document.querySelector("#mail-search").addEventListener("submit", event => {
  event.preventDefault();
  const term = mailQuery.value.trim().toLocaleLowerCase("zh-Hant");
  showInbox(term ? "搜尋結果" : "收件匣", inboxRow.textContent.toLocaleLowerCase("zh-Hant").includes(term));
});
inboxRow.addEventListener("click", () => {
  opened = true;
  update();
  mailFrame.focus();
});
document.querySelector("#read-magazine").addEventListener("click", () => {
  if (immersive) {
    location.href = "index.html?mode=magazine&design=" + design;
    return;
  }
  mode = "magazine";
  update();
  issueFrame.focus();
});
update();