document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  let twitchProfilImgId = params.get("twitchProfilImgId");
  let userName = params.get("userName");

  const initialdelay = parseInt(params.get("delay"), 10);
  const delay = Number.isFinite(initialdelay) ? initialdelay : 5000;

  const initialDelayParam = parseInt(params.get("initialDelay"), 10);
  const initialDelay = Number.isFinite(initialDelayParam)
    ? initialDelayParam
    : 500;

  const preBgDelay = 750;
  const betweenBgAndTitle = 500;
  const betweenTitleAndUnderline = 2150;

  let client;
  try {
    client = new StreamerbotClient({
      host: "127.0.0.1",
      port: 8080,
      endpoint: "/",
      subscribe: {},
    });
  } catch (error) {
    console.log("Streamer.bot nicht verbunden:", error);
  }

  const html = document.documentElement;

  const fontFamilyVar = "--font-family-var";
  const robotoBold = getComputedStyle(html)
    .getPropertyValue(fontFamilyVar)
    .trim();

  const rootBorderColorVar = "--border-color-var";
  const cssBorderColor = getComputedStyle(html)
    .getPropertyValue(rootBorderColorVar)
    .trim();

  const rootBorderVar = "--border-var";
  const cssBorder = getComputedStyle(html)
    .getPropertyValue(rootBorderVar)
    .trim();

  const body = document.body;
  if (robotoBold) body.style.fontFamily = robotoBold;

  const backgroundDiv = document.getElementById("backgroundContainerId");
  const backgroundColorDiv = document.getElementById(
    "backgroundColorContainerId"
  );
  const lastFollowImg = document.getElementById("lastFollowImgId");

  const lastFollowDiv = document.getElementById("lastFollowContainerId");
  const lastFollowTitle = document.getElementById("lastFollowTitleId");

  const hideEl = (el) => {
    if (!el) return;
    el.style.visibility = "hidden";
    el.style.opacity = 0;
  };

  hideEl(backgroundColorDiv);
  hideEl(backgroundDiv);
  hideEl(lastFollowImg);
  hideEl(lastFollowDiv);
  hideEl(lastFollowTitle);

  function lastTwitchFollowToken() {
    const cssClassBgColorRotatedSlideIn =
      "background-color-img-container-rotated-slide-in";
    const cssClassBgColorRotatedSlideOut =
      "background-color-img-container-rotated-slide-out";

    const cssClassTitleSlideIn = "title-slide-in";
    const cssClassTitleSlideOut = "title-slide-out";

    const cssClassUnderlineSlideIn = "underline-slide-in";
    const cssClassUnderlineSlideOut = "underline-slide-out";

    const hidden = "hidden";
    const visible = "visible";

    const zeroNumber = 0;
    const oneNumber = 1;

    const exampleAspectRatio = 300;

    function setImageAndText() {
      const twitchImgUrl = twitchProfilImgId
        ? `https://static-cdn.jtvnw.net/jtv_user_pictures/${twitchProfilImgId}-profile_image-${exampleAspectRatio}x${exampleAspectRatio}.png`
        : "";

      if (lastFollowImg) {
        lastFollowImg.src = twitchImgUrl;
        lastFollowImg.alt = userName ? userName : "";
      }

      if (
        lastFollowTitle &&
        typeof userName === "string" &&
        userName.trim().length > 0
      ) {
        lastFollowTitle.textContent = `Letzter Follow: ${userName}`;

        adjustFontSize();
      }
    }

    function adjustFontSize() {
      if (!lastFollowTitle) return;

      const computedStyle = window.getComputedStyle(lastFollowTitle);
      const baseFontSize = parseFloat(computedStyle.fontSize.trim()) || 70;

      const textLength = lastFollowTitle.textContent.length;
      const containerWidth = lastFollowTitle.offsetWidth || 1300;

      let fontSize = baseFontSize;

      if (textLength > 40) {
        fontSize = baseFontSize * 0.7;
      } else if (textLength > 30) {
        fontSize = baseFontSize * 0.8;
      } else if (textLength > 25) {
        fontSize = baseFontSize * 0.9;
      }

      if (fontSize !== baseFontSize) {
        lastFollowTitle.style.fontSize = `${fontSize}px`;
      } else {
        lastFollowTitle.style.removeProperty("fontSize");
      }
    }

    setImageAndText();

    function parseDurationToMs(durStr) {
      if (!durStr) return 2000;
      durStr = String(durStr).trim();

      if (durStr.includes(",")) durStr = durStr.split(",")[0].trim();
      if (durStr.endsWith("ms")) return parseFloat(durStr);
      if (durStr.endsWith("s")) return parseFloat(durStr) * 1000;

      const n = parseFloat(durStr);
      if (!Number.isNaN(n)) {
        return n < 10 ? n * 1000 : n;
      }

      return 2000;
    }

    function getElementAnimationDurationMs(el) {
      try {
        const cs = window.getComputedStyle(el);
        let animDur = cs.animationDuration || cs.transitionDuration || "";

        const parsed = parseDurationToMs(animDur);
        if (parsed && parsed > 0) return parsed;

        const rootVar = getComputedStyle(html)
          .getPropertyValue("--animation-transition-duration-var")
          .trim();

        return parseDurationToMs(rootVar);
      } catch (e) {
        return 2000;
      }
    }

    const wait = (ms) => new Promise((res) => setTimeout(res, ms));

    async function waitForTitleText(timeout = 2000, interval = 30) {
      const start = performance.now();

      return new Promise((resolve) => {
        (function poll() {
          if (
            lastFollowTitle &&
            lastFollowTitle.textContent &&
            lastFollowTitle.textContent.trim().length > 0
          ) {
            requestAnimationFrame(() => requestAnimationFrame(resolve));

            return;
          }

          if (performance.now() - start >= timeout) {
            resolve();

            return;
          }

          setTimeout(poll, interval);
        })();
      });
    }

    let isRunning = false;

    async function runSequence() {
      if (isRunning) return;
      isRunning = true;

      try {
        await wait(initialDelay);
        await wait(preBgDelay);

        if (backgroundColorDiv)
          backgroundColorDiv.style.transition = "opacity 260ms ease";

        if (lastFollowImg)
          lastFollowImg.style.transition = "opacity 260ms ease";

        if (lastFollowTitle)
          lastFollowTitle.style.transition = "opacity 260ms ease";

        if (backgroundColorDiv) {
          backgroundColorDiv.style.visibility = visible;
          backgroundColorDiv.style.opacity = oneNumber;
        }

        if (backgroundDiv) {
          backgroundDiv.style.visibility = visible;
          backgroundDiv.style.opacity = oneNumber;
        }

        if (lastFollowDiv) {
          lastFollowDiv.style.visibility = visible;
          lastFollowDiv.style.opacity = oneNumber;
        }

        if (lastFollowImg) {
          lastFollowImg.style.visibility = visible;
          lastFollowImg.style.opacity = oneNumber;
        }

        if (backgroundColorDiv) {
          backgroundColorDiv.classList.remove(cssClassBgColorRotatedSlideOut);
          void backgroundColorDiv.offsetWidth;

          backgroundColorDiv.classList.add(cssClassBgColorRotatedSlideIn);
        }

        await wait(betweenBgAndTitle);

        await waitForTitleText(2000, 30);

        if (lastFollowTitle) {
          lastFollowTitle.style.visibility = visible;
          lastFollowTitle.style.opacity = oneNumber;

          lastFollowTitle.classList.remove(
            cssClassTitleSlideOut,
            cssClassUnderlineSlideOut,
            cssClassUnderlineSlideIn
          );

          void lastFollowTitle.offsetWidth;
          lastFollowTitle.classList.add(cssClassTitleSlideIn);
        }

        await wait(betweenTitleAndUnderline);

        if (lastFollowTitle) {
          if (
            lastFollowTitle.textContent &&
            lastFollowTitle.textContent.trim().length > 0
          ) {
            lastFollowTitle.classList.add(cssClassUnderlineSlideIn);
          } else {
            console.warn(
              "Underline skipped: Title text not present at underline step."
            );
          }
        }

        const bgInMs = backgroundColorDiv
          ? getElementAnimationDurationMs(backgroundColorDiv)
          : 0;

        const titleInMs = lastFollowTitle
          ? getElementAnimationDurationMs(lastFollowTitle)
          : 0;

        const imgInMs = lastFollowImg
          ? getElementAnimationDurationMs(lastFollowImg)
          : 0;

        const rootVar = getComputedStyle(html)
          .getPropertyValue("--animation-transition-duration-var")
          .trim();
        const underlineInMs = parseDurationToMs(rootVar);

        const totalInWait = Math.max(
          bgInMs,
          titleInMs,
          imgInMs,
          underlineInMs + betweenTitleAndUnderline
        );

        await wait(totalInWait + 30);

        await wait(delay);

        if (lastFollowTitle) {
          if (lastFollowTitle.classList.contains(cssClassUnderlineSlideIn)) {
            lastFollowTitle.classList.remove(cssClassUnderlineSlideIn);
            lastFollowTitle.classList.add(cssClassUnderlineSlideOut);
            await wait(50);
          }

          lastFollowTitle.classList.remove(cssClassTitleSlideIn);
          void lastFollowTitle.offsetWidth;
          lastFollowTitle.classList.add(cssClassTitleSlideOut);

          const titleOutMs = getElementAnimationDurationMs(lastFollowTitle);
          await wait(titleOutMs + 30);
        }

        if (backgroundColorDiv) {
          backgroundColorDiv.classList.remove(cssClassBgColorRotatedSlideIn);
          void backgroundColorDiv.offsetWidth;
          backgroundColorDiv.classList.add(cssClassBgColorRotatedSlideOut);

          const bgOutMs = getElementAnimationDurationMs(backgroundColorDiv);
          await wait(bgOutMs + 40);
        }

        if (backgroundColorDiv) {
          backgroundColorDiv.style.visibility = hidden;
          backgroundColorDiv.style.opacity = zeroNumber;

          backgroundColorDiv.classList.remove(
            cssClassBgColorRotatedSlideOut,
            cssClassBgColorRotatedSlideIn
          );
        }

        if (backgroundDiv) {
          backgroundDiv.style.visibility = hidden;
          backgroundDiv.style.opacity = zeroNumber;
        }

        if (lastFollowImg) {
          lastFollowImg.style.visibility = hidden;
          lastFollowImg.style.opacity = zeroNumber;
        }

        if (lastFollowDiv) {
          lastFollowDiv.style.visibility = hidden;
          lastFollowDiv.style.opacity = zeroNumber;
        }

        if (lastFollowTitle) {
          lastFollowTitle.style.visibility = hidden;
          lastFollowTitle.style.opacity = zeroNumber;

          lastFollowTitle.classList.remove(
            cssClassTitleSlideOut,
            cssClassTitleSlideIn,
            cssClassUnderlineSlideIn,
            cssClassUnderlineSlideOut
          );
        }
      } catch (err) {
        console.error("Fehler in Animationssequenz:", err);
      } finally {
        isRunning = false;
      }
    }

    window.startFollowAnimation = function (data) {
      if (data && typeof data === "object") {
        if (data.twitchProfilImgId) twitchProfilImgId = data.twitchProfilImgId;
        if (data.userName) userName = data.userName;
        setImageAndText();
      }

      if (!twitchProfilImgId || !userName) {
        console.warn(
          "Animation nicht gestartet: fehlende Parameter (twitchProfilImgId & userName erforderlich)."
        );
        return;
      }

      runSequence();
    };

    if (twitchProfilImgId && userName) {
      runSequence();
    } else {
      console.log(
        "Warte auf URL-Parameter oder externen Trigger (window.startFollowAnimation)."
      );
    }
  }

  lastTwitchFollowToken();

  function securityElementsToken() {
    try {
      const elementArray = [backgroundDiv, lastFollowDiv, lastFollowTitle];

      const eventArray = ["copy", "dragstart", "keydown", "select"];

      const dataStyle = {
        fontFamily: robotoBold,
        border: cssBorder || `1px solid ${cssBorderColor}`,
        WebkitUserSelect: "none",
        userSelect: "none",
        cursor: "default",
        pointerEvents: "none",
      };

      const changeDataStyle = {
        fontFamily: robotoBold,
        WebkitUserSelect: "none",
        userSelect: "none",
        cursor: "default",
        pointerEvents: "none",
      };

      elementArray.forEach((element) => {
        if (!element) return;

        eventArray.forEach((event) => {
          if (!event) return;

          element.addEventListener(event, (e) => e.preventDefault());
        });

        if (dataStyle) Object.assign(element.style, dataStyle);
      });

      [backgroundColorDiv, lastFollowImg].forEach((el) => {
        if (!el) return;

        eventArray.forEach((event) =>
          el.addEventListener(event, (e) => e.preventDefault())
        );

        if (changeDataStyle) Object.assign(el.style, changeDataStyle);
      });
    } catch (error) {
      console.error("Fehler:", error);
    }
  }
  securityElementsToken();
});
