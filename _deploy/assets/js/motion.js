/* 스크롤 연동 효과 공용 모듈 (GSAP ScrollTrigger 대체)
 *
 * fadeIn(요소, 설정) — 바로 나타낸다. 끝 상태는 GSAP 인라인 스타일처럼 애니메이션 층에 남긴다(fill: both).
 *   그래서 기존 CSS hover 이동과의 우선순위가 GSAP 때와 같다. 같은 요소에 다시 부르면 처음부터 다시 한다.
 * reveal(대상, 설정) — 요소 위쪽이 화면 위에서 start% 지점에 닿으면 fadeIn 한다(한 번).
 * inView(요소, {start, end}, 콜백) — 요소 위쪽이 start% 위로, 아래쪽이 end% 아래로 걸친 동안 true.
 * playInView(상자, {wait, start, end}) — 구간에 들어오고 wait ms 뒤 상자 안 영상을 틀고(.playing), 나가면 멈춘다.
 */
(() => {
  const EASE = {
    "power2.out": "cubic-bezier(.33,1,.68,1)",
    "power3.out": "cubic-bezier(.22,1,.36,1)",
    "expo.out": "cubic-bezier(.16,1,.3,1)",
  };
  const SHOWN = { opacity: 1, transform: "translate(0px, 0px)" };

  window.fadeIn = (
    el,
    { duration = 0.7, ease = "power2.out", delay = 0, from, to = SHOWN } = {},
  ) => {
    el._reveal?.cancel();
    // 모바일 패치가 transform 을 !important 로 막은 요소는 GSAP 때처럼 opacity 만 움직인다.
    // (막힌 transform 을 애니메이션에 넣으면 Chrome 이 그 요소를 위치 기준 상자로 바꾼다)
    el.style.transform = "translateY(1px)";
    const locked = getComputedStyle(el).transform === "none";
    el.style.transform = "";
    const frames = (from ? [from, to] : [to]).map((k) =>
      locked ? { opacity: k.opacity } : k,
    );
    return (el._reveal = el.animate(frames, {
      duration: duration * 1000,
      delay: delay * 1000,
      easing: EASE[ease] ?? ease,
      fill: "both",
    }));
  };

  // 가로로 넘기는 줄(넘친 부분이 잘리는 상자) 안의 카드는 잘린 동안 화면 밖으로 잡힌다.
  // GSAP 는 세로 위치만 봤으므로, 그런 카드는 줄 상자가 기준선에 닿을 때 함께 나타낸다.
  const clipBox = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
      if (getComputedStyle(p).overflowX !== "visible" && p.scrollWidth > p.clientWidth + 1) return p;
    return el;
  };
  const watchers = {};
  const watch = (start) =>
    (watchers[start] ??= new IntersectionObserver(
      (entries, io) => {
        for (const e of entries) {
          // 아직 기준선 아래에 있으면 기다린다. 이미 위로 지나간 요소는 바로 나타낸다.
          if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
          io.unobserve(e.target);
          for (const el of e.target._revealKids) el._reveal.play();
          e.target._revealKids.clear();
        }
      },
      { rootMargin: `0px 0px ${start - 100}% 0px` },
    ));

  window.reveal = (targets, { start = 92, delay = 0, ...opts } = {}) => {
    const els = typeof targets === "string" ? document.querySelectorAll(targets) : targets;
    els.forEach((el, i) => {
      fadeIn(el, { ...opts, delay: typeof delay === "function" ? delay(i) : delay }).pause();
      const box = clipBox(el);
      (box._revealKids ??= new Set()).add(el);
      watch(start).unobserve(box);
      watch(start).observe(box);
    });
  };

  window.inView = (el, { start = 100, end = 0 } = {}, onChange) =>
    new IntersectionObserver(([e]) => onChange(e.isIntersecting), {
      rootMargin: `${-end}% 0px ${start - 100}% 0px`,
    }).observe(el);

  window.playInView = (box, { wait = 2000, start = 80, end = 20 } = {}) => {
    const video = box?.querySelector("video");
    if (!video) return;
    let timer;
    inView(box, { start, end }, (on) => {
      clearTimeout(timer);
      if (on) {
        timer = setTimeout(() => {
          box.classList.add("playing");
          video.play().catch(() => {});
        }, wait);
      } else {
        box.classList.remove("playing");
        video.pause();
      }
    });
  };
})();
