// 상담 신청 페이지 풀폼: 모바일(768px 이하)에서 출생년도·지역 선택 상자를 아래에서 올라오는 목록(하단 시트)으로 연다.
// 원래 <select>는 그대로 두고 값만 바꾸므로 폼 제출·검증 코드는 그대로 동작한다.
(function () {
  var SEL = "#birthYear, #region";
  var mq = matchMedia("(max-width: 768px)");
  var css =
    "@media (max-width:768px){" +
    SEL +
    "{pointer-events:none}}" +
    "html:has(.nh-sheet[open]){overflow:hidden}" +
    ".nh-sheet{position:fixed;inset:auto 0 0;margin:0;width:100%;max-width:100%;max-height:72vh;max-height:72dvh;padding:0 0 env(safe-area-inset-bottom);border:0;border-radius:18px 18px 0 0;background:#fff;color:#2c2820;font-family:inherit;display:none;flex-direction:column;box-shadow:0 -8px 30px rgba(0,0,0,.12)}" +
    ".nh-sheet[open]{display:flex;animation:nh-sheet-up .26s ease-out;outline:none}" +
    ".nh-sheet::backdrop{background:rgba(20,15,8,.45)}" +
    ".nh-sheet::before{content:'';flex:none;width:40px;height:4px;border-radius:2px;background:#e0d6c2;margin:10px auto 0}" +
    ".nh-sheet-head{display:flex;align-items:center;justify-content:space-between;padding:10px 20px;border-bottom:1px solid #efe8da}" +
    ".nh-sheet-head strong{font-size:17px;font-weight:700}" +
    ".nh-sheet-head button{width:44px;height:44px;margin-right:-12px;border:0;background:none;font-size:28px;line-height:1;color:#8c8070}" +
    ".nh-sheet-list{overflow-y:auto;overscroll-behavior:contain;padding:4px 12px 16px}" +
    ".nh-sheet-list button{display:block;width:100%;min-height:52px;padding:0 12px;border:0;border-bottom:1px solid #f3eee4;background:none;font:inherit;font-size:16px;color:#2c2820;text-align:left}" +
    ".nh-sheet-list button[aria-pressed=true]{color:#8c7030;font-weight:700;background:#f9f6ef}" +
    ".nh-sheet-list.is-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:14px 16px 20px}" +
    ".nh-sheet-list.is-grid button{border:1px solid #e8e0ce;border-radius:10px;text-align:center}" +
    "@keyframes nh-sheet-up{from{transform:translateY(100%)}}";
  var dlg, title, list, current;

  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "nh-sheet";
    dlg.setAttribute("aria-labelledby", "nh-sheet-title");
    dlg.tabIndex = -1; // 열 때 닫기 버튼이 아니라 시트 자체에 포커스를 둔다(open에서 focus)
    dlg.innerHTML =
      '<div class="nh-sheet-head"><strong id="nh-sheet-title"></strong><button type="button" aria-label="닫기">×</button></div><div class="nh-sheet-list"></div>';
    title = dlg.querySelector("strong");
    list = dlg.querySelector(".nh-sheet-list");
    dlg.querySelector(".nh-sheet-head button").onclick = function () {
      dlg.close();
    };
    // 어두운 바깥 부분을 누르면 닫는다
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
    });
    list.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      current.value = b.value;
      current.dispatchEvent(new Event("change", { bubbles: true }));
      dlg.close();
    });
    document.body.append(dlg);
  }

  function open(sel) {
    current = sel;
    var lab = sel.id && document.querySelector('label[for="' + sel.id + '"]');
    title.textContent = (lab ? lab.textContent : sel.options[0].textContent)
      .replace("*", "")
      .trim();
    var opts = Array.from(sel.options).filter(function (o) {
      return o.value;
    });
    // 지역처럼 짧은 보기는 3칸 격자, 「1975년생 (52세)」처럼 긴 보기는 한 줄 목록
    list.classList.toggle(
      "is-grid",
      opts.every(function (o) {
        return o.textContent.length <= 4;
      }),
    );
    list.replaceChildren.apply(
      list,
      opts.map(function (o) {
        var b = document.createElement("button");
        b.type = "button";
        b.value = o.value;
        b.textContent = o.textContent;
        b.setAttribute("aria-pressed", String(o.value === sel.value));
        return b;
      }),
    );
    dlg.showModal();
    dlg.focus();
    var on = list.querySelector("[aria-pressed=true]");
    if (on) on.scrollIntoView({ block: "center" });
    else list.scrollTop = 0;
  }

  function inside(el, e) {
    var r = el.getBoundingClientRect();
    return (
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom
    );
  }

  var st = document.createElement("style");
  st.textContent = css;
  document.head.append(st);
  build();
  // 모바일에서는 선택 상자가 터치를 받지 않으므로(pointer-events:none) 감싼 요소에서 받는다.
  // iOS는 클릭 처리기가 붙은 요소에만 click을 보내므로 document가 아니라 부모에 단다.
  document.querySelectorAll(SEL).forEach(function (sel) {
    sel.parentElement.addEventListener("click", function (e) {
      if (!mq.matches) return;
      var lab = e.target.closest("label");
      if (lab ? lab.htmlFor !== sel.id : !inside(sel, e)) return;
      e.preventDefault();
      open(sel);
    });
  });
})();
