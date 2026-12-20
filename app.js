// カウンターアプリのロジック（BigInt管理・localStorage永続化・文字サイズ自動調整）
(() => {
  "use strict";

  const STORAGE_KEY = "iphone-counter-value";
  const ZERO = 0n;
  const INCREMENT_STEP = 1n;
  const DECREMENT_STEP = 2n;

  // 表示文字サイズの上限・下限（px）
  const MAX_FONT_SIZE = 128;
  const MIN_FONT_SIZE = 20;

  const displayArea = document.getElementById("display-area");
  const counterEl = document.getElementById("counter-value");
  const incrementBtn = document.getElementById("increment-btn");
  const decrementBtn = document.getElementById("decrement-btn");

  /**
   * localStorage から保存済みのカウント値を復元する。
   * 未保存・不正値・ストレージ利用不可の場合は 0n を返す。
   */
  function loadCount() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null && /^\d+$/.test(saved)) {
        return BigInt(saved);
      }
    } catch (_error) {
      // プライベートブラウズ等で localStorage が使えない場合は初期値で継続
    }
    return ZERO;
  }

  /**
   * 現在のカウント値を文字列として localStorage に保存する。
   */
  function saveCount(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value.toString());
    } catch (_error) {
      // ストレージ容量超過や無効環境でも動作を止めない
    }
  }

  /**
   * 桁数が増えても画面からはみ出さないようにフォントサイズを動的に調整する。
   */
  function adjustFontSize() {
    const availableWidth = displayArea.clientWidth - 8;
    const availableHeight = displayArea.clientHeight - 8;
    if (availableWidth <= 0 || availableHeight <= 0) {
      return;
    }

    // まずは1行表示・最大サイズで計測する
    counterEl.classList.remove("is-wrapped");
    let fontSize = Math.min(MAX_FONT_SIZE, Math.floor(availableHeight * 0.65));
    counterEl.style.fontSize = `${fontSize}px`;

    // 横幅がはみ出す場合は比率から縮小する
    const textWidth = counterEl.scrollWidth;
    if (textWidth > availableWidth) {
      const scaled = Math.floor(fontSize * (availableWidth / textWidth) * 0.96);
      fontSize = Math.max(MIN_FONT_SIZE, scaled);
      counterEl.style.fontSize = `${fontSize}px`;
    }

    // 最小サイズでも1行に収まらない超長桁数の場合は折り返して高さを調整する
    if (counterEl.scrollWidth > availableWidth) {
      counterEl.classList.add("is-wrapped");
      while (counterEl.scrollHeight > availableHeight && fontSize > 12) {
        fontSize -= 2;
        counterEl.style.fontSize = `${fontSize}px`;
      }
    }
  }

  let count = loadCount();

  /**
   * 画面表示とフォントサイズを更新する。
   */
  function render() {
    counterEl.textContent = count.toString();
    adjustFontSize();
  }

  // 「＋」ボタン：+1 する（上限なし）
  incrementBtn.addEventListener("click", () => {
    count += INCREMENT_STEP;
    saveCount(count);
    render();
  });

  // 「−」ボタン：-2 する（0未満にならないよう下限を 0 に固定）
  decrementBtn.addEventListener("click", () => {
    count = count > DECREMENT_STEP ? count - DECREMENT_STEP : ZERO;
    saveCount(count);
    render();
  });

  // 画面サイズ変更や回転時に文字サイズを再調整する
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(() => {
      adjustFontSize();
    });
    observer.observe(displayArea);
  } else {
    window.addEventListener("resize", adjustFontSize);
  }

  // 初期表示を描画
  render();
})();
