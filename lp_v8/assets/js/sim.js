/* ==========================================================================
   COMET 生前式 — Simulation logic (provisional, 2026-12-22 / W20c)
   Answers stay in memory. sessionStorage is written only on consult.
   Internal keys q1=人数 q2=会場 q3=やりたいこと q4=大切にしたいこと stay.
   Visual order (W20b): Q1 想い → Q2 やりたいこと → Q3 会場 → Q4 人数.
   ========================================================================== */

(function () {
  "use strict";

  var AUTO_MS_SINGLE = 500;
  var AUTO_MS_MULTI = 3000;
  var VARIANT = (document.body && document.body.getAttribute("data-sim-variant")) || "a";

  /* Visual step 1–4 → illustration of the matching topic */
  var ILLUST = {
    1: "assets/img/sim/illust_q4.webp",
    2: "assets/img/sim/illust_q3.webp",
    3: "assets/img/sim/illust_q2.webp",
    4: "assets/img/sim/illust_q1.webp"
  };

  var Q1 = {
    le20: { label: "20名以下", count: 20, people: "20名前後", note: "" },
    "21_50": { label: "21～50名", count: 50, people: "50名前後", note: "" },
    "51_100": { label: "51～100名", count: 100, people: "100名前後", note: "" },
    ge101: {
      label: "101名以上",
      count: 100,
      people: "100名以上",
      note: "※100名を超える場合は面談でご相談ください（100名で計算しています）"
    },
    discuss: {
      label: "一緒に決めていきたい",
      count: 50,
      people: "50名前後",
      note: "※人数が未確定のため、50名前後を想定して計算しています"
    }
  };

  var Q2 = {
    home: { label: "自宅や思い出の場所", unit: 1, venue: "ご自宅や思い出の場所", photo: "assets/img/feature/photo1_1.webp" },
    restaurant: { label: "行きつけの飲食店", unit: 1, venue: "行きつけの飲食店（貸切）", photo: "assets/img/offer/card_photo.webp" },
    hotel: { label: "ホテルの宴会場", unit: 2, venue: "ホテルの宴会場", photo: "assets/img/feature/photo1_3.webp" },
    unique: {
      label: "船上・水族館・ライブハウスなど",
      unit: 2,
      venue: "船上・水族館・ライブハウスなどの貸切会場（※会場により別途お見積り）",
      photo: "assets/img/feature/photo1_4.webp"
    },
    discuss: { label: "一緒に決めていきたい", unit: 1.5, venue: "", photo: "" }
  };

  var Q3 = {
    movie: { label: "思い出の映像の上映", min: 5, max: 15, extra: false, program: "思い出ムービーの上映", short: "思い出の映像の上映" },
    live: { label: "楽器の生演奏や歌", min: 10, max: 20, extra: false, program: "ご本人や仲間による演奏・歌", short: "楽器の生演奏や歌" },
    perf: { label: "プロによるパフォーマンス", min: 10, max: 20, extra: false, program: "プロによる特別パフォーマンス", short: "プロによるパフォーマンス" },
    food: { label: "マグロの解体ショー等特別な食の演出", min: 0, max: 0, extra: true, extraKind: "estimate", program: "特別な食の演出", short: "特別な食の演出" },
    hair: { label: "プロのヘアアレンジ・メイク", min: 5, max: 5, extra: false, program: "", short: "プロのヘアアレンジ・メイク" },
    photo: { label: "当日の様子を写真や動画に残す", min: 5, max: 7, extra: false, program: "", short: "当日の様子を写真や動画に残す" },
    online: { label: "オンラインで参加できるようにする", min: 0, max: 0, extra: true, extraKind: "estimate", program: "オンライン参加の皆様とのご挨拶", short: "オンライン参加" },
    flower: { label: "会場を生花で華やかに飾る", min: 0, max: 0, extra: true, extraKind: "estimate", program: "", short: "会場の生花装飾" },
    other: { label: "その他も相談したい（自由入力）", min: 0, max: 0, extra: true, extraKind: "consult", program: "", short: "その他" },
    discuss: { label: "一緒に決めていきたい", min: 0, max: 0, extra: false, program: "", short: "一緒に決めていきたい" }
  };

  var Q3_ORDER = ["movie", "live", "perf", "food", "hair", "photo", "online", "flower", "other", "discuss"];

  var Q4 = {
    natsukashii: {
      label: "大切な人たちと集まり、懐かしい話に花を咲かせたい",
      title: "気心の知れた人たちと思い出溢れる場で過ごす会",
      titleHtml: "気心の知れた人たちと<br>思い出溢れる場で過ごす会",
      titleHtmlSp: "気心の知れた人たち<br>と思い出溢れる場で<br>過ごす会",
      tagline: "懐かしい思い出をみんなで振り返る1日に",
      taglineHtmlSp: "懐かしい思い出を<br>みんなで振り返る1日に",
      program: ["思い出の写真を囲んだ語らい"],
      photo: "assets/img/offer/card_photo.webp"
    },
    like: {
      label: "自分の好きなことを盛り込み、みんなで楽しみたい",
      title: "好きなことを詰め込んで、みんなで笑い合う会",
      titleHtml: "好きなことを詰め込んで、みんなで笑い合う会",
      titleHtmlSp: "好きなことを詰め込んで、<br>みんなで笑い合う会",
      tagline: "あなたらしさを、みんなで楽しむ1日に",
      taglineHtmlSp: "あなたらしさを、<br>みんなで楽しむ1日に",
      program: ["ご本人の趣味を楽しむ時間"],
      photo: "assets/img/fv/slider01_pc.webp"
    },
    thanks: {
      label: "支えてくれた人たちに感謝を伝えたい",
      title: "支えてくれた人たちへ「ありがとう」を伝える会",
      titleHtml: "支えてくれた人たちへ「ありがとう」を伝える会",
      titleHtmlSp: "支えてくれた人たちへ<br>「ありがとう」を伝える会",
      tagline: "感謝の気持ちを、直接言葉にして届ける1日に",
      taglineHtmlSp: "感謝の気持ちを、<br>直接言葉にして届ける1日に",
      program: ["お世話になった方への感謝の言葉"],
      photo: "assets/img/offer/photo01.webp"
    },
    future: {
      label: "これからの人生が、もっと楽しみになる一日にしたい",
      title: "これからの人生を祝う、門出の会",
      titleHtml: "これからの人生を祝う、門出の会",
      titleHtmlSp: "これからの人生を祝う、<br>門出の会",
      tagline: "新しい毎日が楽しみになる1日に",
      taglineHtmlSp: "新しい毎日が<br>楽しみになる1日に",
      program: ["これからの抱負の発表"],
      photo: "assets/img/fv/slider02_pc.webp"
    },
    memory: {
      label: "家族や仲間と、何年先も語り合える思い出を作りたい",
      title: "何年先も語り合える、記念の会",
      titleHtml: "何年先も語り合える、記念の会",
      titleHtmlSp: "何年先も語り合える、<br>記念の会",
      tagline: "みんなの心に残る思い出をつくる1日に",
      taglineHtmlSp: "みんなの心に残る<br>思い出をつくる1日に",
      program: ["ご友人・ご家族からのメッセージ"],
      photo: "assets/img/feature/photo1_1.webp"
    },
    consult: {
      label: "相談しながら考えたい",
      title: "あなたらしい会を、一緒に考えましょう",
      titleHtml: "あなたらしい会を、一緒に考えましょう",
      titleHtmlSp: "あなたらしい会を、<br>一緒に考えましょう",
      tagline: "面談でご希望を伺いながら形にしていきます",
      taglineHtmlSp: "面談でご希望を伺いながら<br>形にしていきます",
      program: [],
      photo: "assets/img/price/photo01.webp"
    }
  };

  var PROGRAM_START = ["受付", "ご本人の挨拶・乾杯", "お食事・ご歓談"];
  var PROGRAM_END = ["皆様との記念写真", "お開き・お見送り"];

  var VENUE_STAGE = {
    venue: "ステージ・音響設備のある貸切会場",
    photo: "assets/img/feature/photo1_2.webp"
  };
  var VENUE_HALL = {
    venue: "貸会議室や公民館などの貸切会場",
    photo: "assets/img/price/photo01.webp"
  };

  var state = blankState();
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var autoTimer = null;
  var autoEndsAt = 0;

  function blankState() {
    return { step: 1, q1: null, q2: null, q3: [], q3Other: "", q4: null };
  }

  function manFloor(n) {
    return Math.floor(n);
  }

  function yenMan(n) {
    return "約" + manFloor(n) + "万";
  }

  function yenManWave(n) {
    return "約" + manFloor(n) + "万〜";
  }

  function formatUnit(unit) {
    var s = unit === Math.floor(unit) ? String(unit) : String(unit);
    return "※ゲスト1人あたり" + s + "万として試算";
  }

  function optionPriceLabel(opt) {
    if (opt.extra) {
      return opt.extraKind === "consult" ? "別途ご相談" : "別途お見積り";
    }
    if (opt.min === opt.max) return "約" + opt.min + "万";
    return "約" + opt.min + "〜" + opt.max + "万";
  }

  function resolveVenue(answers) {
    var v = Q2[answers.q2];
    if (!v) return { venue: "", photo: "" };
    if (answers.q2 !== "discuss") {
      return { venue: v.venue, photo: v.photo };
    }
    var q3 = answers.q3 || [];
    if (q3.indexOf("live") !== -1 || q3.indexOf("perf") !== -1) {
      return { venue: VENUE_STAGE.venue, photo: VENUE_STAGE.photo };
    }
    return { venue: VENUE_HALL.venue, photo: VENUE_HALL.photo };
  }

  function buildProgram(answers) {
    var items = PROGRAM_START.slice();
    var q3 = answers.q3 || [];
    Q3_ORDER.forEach(function (key) {
      if (q3.indexOf(key) === -1) return;
      var p = Q3[key].program;
      if (p) items.push(p);
    });
    var q4 = Q4[answers.q4];
    if (q4 && q4.program && q4.program.length && answers.q4 !== "consult") {
      q4.program.forEach(function (p) { items.push(p); });
    }
    PROGRAM_END.forEach(function (p) { items.push(p); });
    return items;
  }

  function compute(answers) {
    var a1 = Q1[answers.q1];
    var a2 = Q2[answers.q2];
    var a4 = Q4[answers.q4];
    var q3 = answers.q3 || [];
    var otherText = (answers.q3Other || "").trim();

    var count = a1 ? a1.count : 0;
    var unit = a2 ? a2.unit : 0;
    var base = count * unit;

    var optMin = 0;
    var breakdown = [];
    var discussOnly = q3.length === 1 && q3[0] === "discuss";

    if (discussOnly) {
      breakdown.push({ label: "面談でご提案します", price: "面談でご提案します", discuss: true });
    } else {
      Q3_ORDER.forEach(function (key) {
        if (q3.indexOf(key) === -1) return;
        if (key === "discuss") return;
        var opt = Q3[key];
        var label = opt.label;
        var price = optionPriceLabel(opt);
        if (key === "other") {
          if (otherText) {
            label = "その他（" + otherText + "）";
          }
          price = "別途ご相談";
        }
        if (!opt.extra) optMin += opt.min;
        breakdown.push({ label: label, price: price, extra: opt.extra });
      });
    }

    var ref = base + optMin;
    var fee = count * 1;
    var net = ref - fee;
    var venue = resolveVenue(answers);
    var program = buildProgram(answers);

    var wantLabels = [];
    q3.forEach(function (key) {
      if (!Q3[key]) return;
      if (key === "other") {
        wantLabels.push(otherText ? "その他も相談したい（自由入力）：" + otherText : "その他も相談したい（自由入力）");
      } else {
        wantLabels.push(Q3[key].label);
      }
    });

    var optContact;
    if (discussOnly) {
      optContact = "面談でご提案します";
    } else if (!breakdown.length) {
      optContact = "なし";
    } else {
      optContact = breakdown.map(function (b) { return b.label + "（" + b.price + "）"; }).join(" / ");
    }

    var optTotalLabel;
    if (discussOnly) {
      optTotalLabel = "面談でご提案します";
    } else if (optMin > 0) {
      optTotalLabel = yenManWave(optMin);
    } else if (breakdown.length) {
      var allConsult = breakdown.every(function (b) { return b.price === "別途ご相談"; });
      optTotalLabel = allConsult ? "別途ご相談" : "別途お見積り";
    } else {
      optTotalLabel = "約0万〜";
    }

    var netLabel = net <= 0 ? "会費の範囲で収まる目安" : yenManWave(net);
    var peopleContact = a1 ? a1.people + (a1.note ? "（" + a1.note.replace(/^※/, "") + "）" : "") : "";

    return {
      peopleCount: count,
      peopleLabel: a1 ? a1.people : "",
      peopleNote: a1 ? a1.note : "",
      q1Label: a1 ? a1.label : "",
      q2Label: a2 ? a2.label : "",
      q4Label: a4 ? a4.label : "",
      unit: unit,
      unitNote: formatUnit(unit),
      base: base,
      optMin: optMin,
      ref: ref,
      fee: fee,
      net: net,
      netLabel: netLabel,
      priceLabel: yenManWave(ref),
      totalLabel: yenMan(ref),
      baseLabel: yenMan(base),
      optTotalLabel: optTotalLabel,
      feeLabel: yenManWave(fee),
      venueLabel: venue.venue,
      venuePhoto: venue.photo,
      heroPhoto: a4 ? a4.photo : "",
      title: a4 ? a4.title : "",
      titleHtml: a4 ? a4.titleHtml : "",
      titleHtmlSp: a4 ? a4.titleHtmlSp : "",
      tagline: a4 ? a4.tagline : "",
      taglineHtmlSp: a4 ? a4.taglineHtmlSp : "",
      program: program,
      programConsult: answers.q4 === "consult",
      breakdown: breakdown,
      discussOnly: discussOnly,
      contact: {
        "大切にしたいこと": a4 ? a4.label : "",
        "やりたいこと": wantLabels.join(" / "),
        "会場": a2 ? a2.label : "",
        "人数": peopleContact,
        "会のかたち": a4 ? a4.title : "",
        "参考価格": yenManWave(ref),
        "基本料金": yenMan(base),
        "オプション": optContact,
        "会費の目安": yenManWave(fee),
        "実質負担": netLabel,
        "おすすめ会場": venue.venue
      }
    };
  }

  /* DOM ---------------------------------------------------------------- */

  var quizView = document.getElementById("quiz-view");
  var resultView = document.getElementById("result-view");
  var intro = document.getElementById("sim-intro");
  var qnumEl = document.getElementById("sim-qnum");
  var fracEl = document.getElementById("sim-frac");
  var illustEl = document.getElementById("sim-illust");
  var backBtn = document.getElementById("sim-back");
  var backSpacer = document.getElementById("sim-back-spacer");
  var nextBtn = document.getElementById("sim-next");
  var nextLabel = nextBtn ? nextBtn.querySelector(".sim-next__label") : null;
  var otherWrap = document.getElementById("sim-other");
  var otherPanel = document.getElementById("sim-other-panel");
  var otherInput = document.getElementById("sim-other-input");
  var countEl = document.getElementById("sim-select-count");
  var liveEl = document.getElementById("sim-auto-live");

  function hasAnswer(step) {
    if (step === 1) return !!state.q4;
    if (step === 2) return state.q3.length > 0;
    if (step === 3) return !!state.q2;
    if (step === 4) return !!state.q1;
    return false;
  }

  function otherInputActive() {
    return !!(otherInput && document.activeElement === otherInput);
  }

  function clearAuto() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
    autoEndsAt = 0;
    if (nextBtn) nextBtn.classList.remove("is-auto");
  }

  function isMultiStep(step) {
    return step === 2;
  }

  function autoDelay(step) {
    return isMultiStep(step) ? AUTO_MS_MULTI : AUTO_MS_SINGLE;
  }

  function announceAuto() {
    if (!liveEl) return;
    liveEl.textContent = "";
    var msg;
    if (state.step === 4) msg = "結果を表示します";
    else if (isMultiStep(state.step)) msg = "3秒後に次の質問へ進みます";
    else msg = "次の質問へ進みます";
    window.setTimeout(function () {
      if (liveEl && autoTimer) liveEl.textContent = msg;
    }, 20);
  }

  function startAuto() {
    var wasRunning = !!autoTimer;
    clearAuto();
    if (!hasAnswer(state.step)) return;
    if (otherInputActive()) return;
    if (resultView && !resultView.hidden) return;

    if (!wasRunning) announceAuto();

    var delay = autoDelay(state.step);
    var showFill = isMultiStep(state.step) && !prefersReduced && nextBtn;
    if (showFill) {
      nextBtn.classList.remove("is-auto");
      void nextBtn.offsetWidth;
      nextBtn.classList.add("is-auto");
    }

    autoEndsAt = Date.now() + delay;
    autoTimer = window.setTimeout(function () {
      autoTimer = null;
      autoEndsAt = 0;
      if (nextBtn) nextBtn.classList.remove("is-auto");
      if (otherInputActive()) return;
      if (!hasAnswer(state.step)) return;
      advance();
    }, delay);
  }

  function updateSelectMeta() {
    if (!countEl) return;
    if (VARIANT !== "b" || state.step !== 2) {
      countEl.hidden = true;
      countEl.textContent = "";
      return;
    }
    var n = state.q3.length;
    if (n > 0) {
      countEl.hidden = false;
      countEl.textContent = n + "つ選択中";
    } else {
      countEl.hidden = true;
      countEl.textContent = "";
    }
  }

  function updateProgress() {
    qnumEl.textContent = "Q" + state.step;
    fracEl.textContent = state.step + "/4";
    document.querySelectorAll(".sim-progress__bar").forEach(function (bar) {
      var n = Number(bar.getAttribute("data-bar"));
      bar.classList.toggle("is-on", n <= state.step);
    });
    illustEl.src = ILLUST[state.step];
    if (intro) intro.hidden = state.step !== 1;
    backBtn.hidden = state.step === 1;
    if (backSpacer) backSpacer.hidden = state.step !== 1;
    nextBtn.disabled = !hasAnswer(state.step);
    // 1つだけ選ぶ質問は、選ぶと自動で進むので「次へ」を出さない
    nextBtn.hidden = !isMultiStep(state.step);
    nextBtn.parentNode.hidden = state.step === 1;
    if (nextLabel) {
      nextLabel.innerHTML = state.step === 4
        ? "結果をみる"
        : '次へ <span aria-hidden="true">→</span>';
    }
    updateSelectMeta();
  }

  function showPanel(step, animate) {
    document.querySelectorAll(".sim-panel").forEach(function (panel) {
      var n = Number(panel.getAttribute("data-step"));
      var on = n === step;
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
      if (on && animate && !prefersReduced) {
        panel.classList.remove("is-active");
        void panel.offsetWidth;
        panel.classList.add("is-active");
      }
    });
  }

  function syncChoices() {
    document.querySelectorAll(".sim-choice[data-q='1']").forEach(function (btn) {
      var on = btn.getAttribute("data-value") === state.q1;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".sim-choice[data-q='2']").forEach(function (btn) {
      var on = btn.getAttribute("data-value") === state.q2;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".sim-choice[data-q='3']").forEach(function (btn) {
      var val = btn.getAttribute("data-value");
      var on = state.q3.indexOf(val) !== -1;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll(".sim-choice[data-q='4']").forEach(function (btn) {
      var on = btn.getAttribute("data-value") === state.q4;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });

    var otherOn = state.q3.indexOf("other") !== -1;
    if (otherWrap) otherWrap.classList.toggle("is-open", otherOn);
    if (otherPanel) otherPanel.hidden = !otherOn;
    if (otherInput && otherInput.value !== state.q3Other) otherInput.value = state.q3Other;
    updateSelectMeta();
  }

  function goTo(step, animate) {
    clearAuto();
    state.step = step;
    showPanel(step, animate !== false);
    updateProgress();
    syncChoices();
    var stage = document.querySelector(".sim-stage");
    if (stage && step > 1) {
      var top = stage.getBoundingClientRect().top + window.pageYOffset - 24;
      if (!prefersReduced) window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    } else if (step === 1) {
      if (!prefersReduced) window.scrollTo({ top: 0, behavior: "smooth" });
      else window.scrollTo(0, 0);
    }
  }

  function advance() {
    if (!hasAnswer(state.step)) return;
    if (state.step < 4) goTo(state.step + 1, true);
    else showResult();
  }

  function selectQ1or2or4(q, value) {
    if (q === 1) state.q1 = value;
    if (q === 2) state.q2 = value;
    if (q === 4) state.q4 = value;
    syncChoices();
    updateProgress();
  }

  function toggleQ3(value) {
    var list = state.q3.slice();
    var i = list.indexOf(value);
    if (value === "discuss") {
      if (i !== -1) {
        list = [];
      } else {
        list = ["discuss"];
        state.q3Other = "";
      }
    } else {
      if (list.indexOf("discuss") !== -1) {
        list = list.filter(function (v) { return v !== "discuss"; });
      }
      if (i !== -1) {
        list.splice(i, 1);
        if (value === "other") state.q3Other = "";
      } else {
        list.push(value);
      }
    }
    state.q3 = list;
    syncChoices();
    updateProgress();
    if (value === "other" && state.q3.indexOf("other") !== -1 && otherInput) {
      otherInput.focus();
    }
  }

  function afterChoice(q, value) {
    if (q === 3 && value === "other" && state.q3.indexOf("other") !== -1) {
      clearAuto();
      return;
    }
    if (hasAnswer(state.step)) startAuto();
    else clearAuto();
  }

  function fillResult(r) {
    if (!r) return;
    var isSp = window.matchMedia("(max-width: 767px)").matches;
    var titleEl = document.getElementById("result-title");
    var tagEl = document.getElementById("result-tagline");
    if (!titleEl) return;
    titleEl.innerHTML = isSp ? (r.titleHtmlSp || r.title) : (r.titleHtml || r.title);
    if (tagEl) tagEl.innerHTML = isSp ? (r.taglineHtmlSp || r.tagline) : r.tagline;

    var hero = document.getElementById("result-hero");
    if (hero) {
      hero.src = r.heroPhoto;
      hero.alt = r.title;
    }

    var priceEl = document.getElementById("result-price");
    if (priceEl) priceEl.textContent = r.priceLabel;
    var planEl = document.getElementById("result-plan");
    if (planEl) planEl.textContent = r.peopleLabel + "／オリジナルプラン";

    var noteEl = document.getElementById("result-people-note");
    if (noteEl) {
      if (r.peopleNote) {
        noteEl.hidden = false;
        noteEl.textContent = r.peopleNote;
      } else {
        noteEl.hidden = true;
        noteEl.textContent = "";
      }
    }

    var feeEl = document.getElementById("result-fee");
    if (feeEl) feeEl.textContent = r.feeLabel;
    var netEl = document.getElementById("result-net");
    if (netEl) {
      var netBox = netEl.closest(".sim-result__fee-box");
      netEl.textContent = r.netLabel;
      if (netBox) netBox.classList.toggle("is-message", r.net <= 0);
    }

    var bdTotal = document.getElementById("bd-total");
    var bdBase = document.getElementById("bd-base");
    var bdUnit = document.getElementById("bd-unit");
    var bdOpt = document.getElementById("bd-opt-total");
    if (bdTotal) bdTotal.textContent = r.totalLabel;
    if (bdBase) bdBase.textContent = r.baseLabel;
    if (bdUnit) bdUnit.textContent = r.unitNote;
    if (bdOpt) bdOpt.textContent = r.optTotalLabel;

    var ul = document.getElementById("bd-items");
    if (ul) {
      ul.innerHTML = "";
      r.breakdown.forEach(function (item) {
        var li = document.createElement("li");
        var s1 = document.createElement("span");
        s1.textContent = item.label;
        if (item.discuss) {
          li.appendChild(s1);
        } else {
          var s2 = document.createElement("span");
          s2.textContent = item.price;
          li.appendChild(s1);
          li.appendChild(s2);
        }
        ul.appendChild(li);
      });
    }

    var venueEl = document.getElementById("result-venue");
    if (venueEl) venueEl.textContent = r.venueLabel;
    var vp = document.getElementById("result-venue-photo");
    if (vp) {
      vp.src = r.venuePhoto;
      vp.alt = r.venueLabel;
    }

    var ol = document.getElementById("result-program");
    if (ol) {
      ol.innerHTML = "";
      r.program.forEach(function (p) {
        var li = document.createElement("li");
        li.textContent = p;
        ol.appendChild(li);
      });
    }
    var consultNote = document.getElementById("result-program-consult");
    if (consultNote) consultNote.hidden = !r.programConsult;

    var bdTrigger = document.getElementById("breakdown-trigger");
    var bdWrap = document.getElementById("sim-breakdown");
    if (bdTrigger) bdTrigger.setAttribute("aria-expanded", "false");
    if (bdWrap) bdWrap.classList.remove("is-open");
  }

  function renderResult() {
    fillResult(compute(state));
  }

  function showResult() {
    clearAuto();
    renderResult();
    quizView.hidden = true;
    resultView.hidden = false;
    if (!prefersReduced) window.scrollTo({ top: 0, behavior: "smooth" });
    else window.scrollTo(0, 0);
  }

  function resetAll() {
    clearAuto();
    state = blankState();
    if (otherInput) otherInput.value = "";
    if (liveEl) liveEl.textContent = "";
    resultView.hidden = true;
    quizView.hidden = false;
    goTo(1, true);
  }

  function bindBreakdown() {
    var btn = document.getElementById("breakdown-trigger");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var wrap = document.getElementById("sim-breakdown");
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      if (wrap) wrap.classList.toggle("is-open", !open);
    });
  }

  function keyByLabel(map, label) {
    if (!label) return null;
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      if (map[keys[i]].label === label) return keys[i];
    }
    return null;
  }

  function answersFromContact(c) {
    if (!c || typeof c !== "object") return null;
    var q4 = keyByLabel(Q4, c["大切にしたいこと"]);
    var q2 = keyByLabel(Q2, c["会場"]);
    var q1 = null;
    Object.keys(Q1).forEach(function (k) {
      var p = Q1[k];
      var peopleStr = p.people + (p.note ? "（" + p.note.replace(/^※/, "") + "）" : "");
      if (c["人数"] === peopleStr || (typeof c["人数"] === "string" && c["人数"].indexOf(p.people) === 0)) {
        if (!q1) q1 = k;
      }
    });
    var q3 = [];
    var q3Other = "";
    var want = c["やりたいこと"] || "";
    if (want) {
      want.split(" / ").forEach(function (part) {
        var k = keyByLabel(Q3, part);
        if (k) {
          q3.push(k);
        } else if (part.indexOf("その他も相談したい") === 0) {
          q3.push("other");
          var idx = part.indexOf("：");
          if (idx !== -1) q3Other = part.slice(idx + 1);
        } else if (part === "ヘアメイク・メイク") {
          q3.push("hair");
        }
      });
    }
    if (!q1 && !q2 && !q4 && !q3.length) return null;
    return { q1: q1, q2: q2, q3: q3, q3Other: q3Other, q4: q4 };
  }

  function parseStored(raw) {
    var parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.answers && parsed.contact) {
      return { answers: parsed.answers, contact: parsed.contact };
    }
    return { answers: answersFromContact(parsed), contact: parsed };
  }

  function initContactSummary() {
    var wrap = document.getElementById("sim-summary");
    var content = document.getElementById("sim-summary-content");
    if (!wrap || !content) return;
    var raw = "";
    try { raw = sessionStorage.getItem("comet_sim_result") || ""; } catch (e) { raw = ""; }
    if (!raw.trim()) return;
    wrap.hidden = false;
    try {
      var stored = parseStored(raw);
      if (stored && stored.answers && stored.answers.q1 && stored.answers.q2 && stored.answers.q4) {
        fillResult(compute(stored.answers));
      } else if (stored && stored.contact) {
        fillResultFromContact(stored.contact);
      }
    } catch (e) {
      /* keep markup empty */
    }
    bindBreakdown();
  }

  function fillResultFromContact(c) {
    var titleEl = document.getElementById("result-title");
    if (titleEl) titleEl.textContent = c["会のかたち"] || "";
    var tagEl = document.getElementById("result-tagline");
    if (tagEl) tagEl.textContent = "";
    var priceEl = document.getElementById("result-price");
    if (priceEl) priceEl.textContent = c["参考価格"] || "";
    var planEl = document.getElementById("result-plan");
    if (planEl) planEl.textContent = c["人数"] || "";
    var feeEl = document.getElementById("result-fee");
    if (feeEl) feeEl.textContent = c["会費の目安"] || "";
    var netEl = document.getElementById("result-net");
    if (netEl) {
      netEl.textContent = c["実質負担"] || "";
      var netBox = netEl.closest(".sim-result__fee-box");
      if (netBox) netBox.classList.toggle("is-message", (c["実質負担"] || "").indexOf("会費の範囲") !== -1);
    }
    var venueEl = document.getElementById("result-venue");
    if (venueEl) venueEl.textContent = c["おすすめ会場"] || c["会場"] || "";
    var bdTotal = document.getElementById("bd-total");
    if (bdTotal) bdTotal.textContent = (c["参考価格"] || "").replace("〜", "");
    var bdBase = document.getElementById("bd-base");
    if (bdBase) bdBase.textContent = c["基本料金"] || "";
    var bdOpt = document.getElementById("bd-opt-total");
    if (bdOpt) bdOpt.textContent = c["オプション"] || "";
    var noteEl = document.getElementById("result-people-note");
    if (noteEl) {
      var n = c["人数"] || "";
      var show = n.indexOf("未確定") !== -1 || n.indexOf("仮に計算") !== -1 || n.indexOf("想定して") !== -1;
      noteEl.hidden = !show;
      noteEl.textContent = show ? "※" + n.replace(/^.*（/, "").replace(/）$/, "") : "";
    }
  }

  /* Events ------------------------------------------------------------- */

  if (quizView) {
    document.querySelectorAll(".sim-choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var q = Number(btn.getAttribute("data-q"));
        var value = btn.getAttribute("data-value");
        if (q === 3) toggleQ3(value);
        else selectQ1or2or4(q, value);
        afterChoice(q, value);
      });
    });

    if (otherInput) {
      otherInput.addEventListener("input", function () {
        state.q3Other = otherInput.value;
        clearAuto();
      });
      otherInput.addEventListener("focus", function () {
        clearAuto();
      });
      otherInput.addEventListener("blur", function () {
        if (state.step === 2 && state.q3.indexOf("other") !== -1 && hasAnswer(2)) {
          startAuto();
        }
      });
    }

    var otherTitle = document.querySelector(".sim-other__title");
    if (otherTitle) {
      otherTitle.addEventListener("click", function () {
        toggleQ3("other");
        afterChoice(3, "other");
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (nextBtn.disabled) return;
        clearAuto();
        advance();
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        clearAuto();
        if (liveEl) liveEl.textContent = "";
        if (state.step > 1) goTo(state.step - 1, true);
      });
    }

    bindBreakdown();

    var consultBtn = document.getElementById("sim-consult");
    if (consultBtn) {
      consultBtn.addEventListener("click", function () {
        var r = compute(state);
        try {
          sessionStorage.setItem("comet_sim_result", JSON.stringify({
            v: 2,
            answers: { q1: state.q1, q2: state.q2, q3: state.q3, q3Other: state.q3Other, q4: state.q4 },
            contact: r.contact
          }));
        } catch (e) {
          /* ignore */
        }
        window.location.href = "contact.html";
      });
    }

    var retryBtn = document.getElementById("sim-retry");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        resetAll();
      });
    }

    window.addEventListener("resize", function () {
      if (resultView && !resultView.hidden) renderResult();
    });
  }

  /* Self-check of the four leader scenarios (dev helper) */
  function selfCheck() {
    var cases = [
      {
        name: "A",
        answers: { q1: "le20", q2: "home", q3: ["hair"], q3Other: "", q4: "natsukashii" },
        expect: { price: "約25万〜", fee: "約20万〜", net: "約5万〜", base: 20, opt: 5 }
      },
      {
        name: "B",
        answers: { q1: "21_50", q2: "discuss", q3: ["live", "perf"], q3Other: "", q4: "like" },
        expect: { price: "約95万〜", fee: "約50万〜", net: "約45万〜", venue: "ステージ・音響設備のある貸切会場" }
      },
      {
        name: "C",
        answers: { q1: "51_100", q2: "hotel", q3: ["movie", "photo", "flower"], q3Other: "", q4: "thanks" },
        expect: { price: "約210万〜", fee: "約100万〜", net: "約110万〜" }
      },
      {
        name: "D",
        answers: { q1: "discuss", q2: "restaurant", q3: ["discuss"], q3Other: "", q4: "consult" },
        expect: { price: "約50万〜", fee: "約50万〜", net: "会費の範囲で収まる目安", note: true }
      }
    ];
    return cases.map(function (c) {
      var r = compute(c.answers);
      var keys = Object.keys(r.contact);
      var orderOk = keys[0] === "大切にしたいこと" && keys[1] === "やりたいこと" && keys[2] === "会場" && keys[3] === "人数";
      var ok =
        r.priceLabel === c.expect.price &&
        r.feeLabel === c.expect.fee &&
        r.netLabel === c.expect.net &&
        (!c.expect.venue || r.venueLabel === c.expect.venue) &&
        (!c.expect.note || !!r.peopleNote) &&
        orderOk;
      return { name: c.name, ok: ok, got: { price: r.priceLabel, fee: r.feeLabel, net: r.netLabel, venue: r.venueLabel, note: r.peopleNote, keys: keys } };
    });
  }

  window.__cometSim = {
    compute: compute,
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    setState: function (next) {
      state = Object.assign(blankState(), next);
      syncChoices();
      updateProgress();
    },
    goTo: goTo,
    showResult: showResult,
    resetAll: resetAll,
    selfCheck: selfCheck,
    startAuto: startAuto,
    clearAuto: clearAuto,
    isAutoRunning: function () { return !!autoTimer; },
    autoRemaining: function () { return autoTimer ? Math.max(0, autoEndsAt - Date.now()) : 0; },
    variant: VARIANT,
    AUTO_MS_SINGLE: AUTO_MS_SINGLE,
    AUTO_MS_MULTI: AUTO_MS_MULTI,
    fillResult: fillResult,
    parseStored: parseStored
  };

  if (quizView) {
    updateProgress();
    syncChoices();
  }
  initContactSummary();
})();
