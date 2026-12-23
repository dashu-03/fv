/**
 * FV 旗舰官网交互脚本（零外部依赖）
 * 1. 首屏悬浮顶栏滚动毛玻璃切换 + Apple 级滚动入场渐显；
 * 2. 深色/浅色主题真实截屏平滑切换；
 * 3. 点击任意设备截屏弹出全屏高清灯箱；
 * 4. 同步 version.json 版本号、下载链接、SHA-256 与更新日志。
 */

(function () {
  "use strict";

  const DEFAULT_CONFIG = {
    version: "3.0.1",
    versionCode: 14,
    releaseDate: "2026-12-23",
    minAndroid: "适用于 Android 13 及以上",
    fileSize: "正式版安装包",
    downloadUrl: "https://github.com/dashu-03/fv/releases/latest/download/fv-release.apk",
    releasesUrl: "https://github.com/dashu-03/fv/releases",
    changelog: []
  };

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyReleaseConfig(cfg) {
    const versionText = cfg.version.startsWith("v") ? cfg.version : `v${cfg.version}`;

    document.querySelectorAll("[data-version-badge]").forEach((el) => {
      el.textContent = versionText;
    });

    const specVersion = document.querySelector("[data-spec-version]");
    if (specVersion) specVersion.textContent = versionText;

    const specDate = document.querySelector("[data-spec-date]");
    if (specDate) specDate.textContent = cfg.releaseDate;

    const specOs = document.querySelector("[data-spec-os]");
    if (specOs) specOs.textContent = cfg.minAndroid;

    const specSize = document.querySelector("[data-spec-size]");
    if (specSize) specSize.textContent = cfg.fileSize;

    document.querySelectorAll("[data-download-link]").forEach((el) => {
      el.setAttribute("href", cfg.downloadUrl);
    });
    document.querySelectorAll("[data-releases-link]").forEach((el) => {
      el.setAttribute("href", cfg.releasesUrl);
    });

    if (Array.isArray(cfg.changelog) && cfg.changelog.length > 0) {
      renderChangelog(cfg.changelog);
    }
  }

  function renderChangelog(entries) {
    const container = document.getElementById("changelogTimeline");
    if (!container) return;
    container.innerHTML = entries
      .map((entry) => {
        const itemsHtml = (entry.items || [])
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("");
        return `
          <article class="log-row">
            <div class="log-left">
              <strong class="log-ver">${escapeHtml(entry.version)}</strong>
              <time class="log-date">${escapeHtml(entry.date)}</time>
            </div>
            <ul class="log-items">${itemsHtml}</ul>
          </article>
        `;
      })
      .join("");
  }

  function setupScrollEffects() {
    const header = document.getElementById("siteHeader");
    const darkStage = document.getElementById("theme-stage");
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 12);

      // 顶栏滚过深色舞台时自动切换为深色液态玻璃，保持高对比度通透感
      if (darkStage) {
        const rect = darkStage.getBoundingClientRect();
        const headerH = header.offsetHeight || 48;
        const overDark = rect.top <= headerH * 0.5 && rect.bottom > headerH * 0.5;
        header.classList.toggle("is-over-dark", overDark);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    // Apple 级渐显入场动画
    const reveals = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-inview"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  function setupThemePreviewSwitcher() {
    const pills = document.querySelectorAll(".seg-pill[data-theme-target]");
    const imgLight = document.getElementById("themeImgLight");
    const figure = document.getElementById("themeTabletFigure");
    if (!pills.length || !imgLight || !figure) return;

    pills.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.themeTarget;
        pills.forEach((p) => {
          const active = p === btn;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-selected", String(active));
        });

        const isLight = mode === "light";
        imgLight.classList.toggle("is-visible", isLight);
        figure.setAttribute(
          "data-lightbox",
          isLight ? "./assets/screen-tablet-home-light.jpg" : "./assets/screen-tablet-home-dark.jpg"
        );
        figure.setAttribute(
          "data-caption",
          isLight ? "FV 平板端首页 · 浅色模式" : "FV 平板端首页 · 深色模式"
        );
      });
    });
  }

  function setupLightbox() {
    const modal = document.getElementById("lightboxModal");
    const img = document.getElementById("lightboxImg");
    const caption = document.getElementById("lightboxCaption");
    const closeBtn = document.getElementById("lightboxClose");
    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");
    if (!modal || !img || !caption) return;

    // 按出现顺序去重收集页面全部真实截屏，支持画廊内左右切换
    const seen = new Set();
    const gallery = [];
    document.querySelectorAll("[data-lightbox]").forEach((el) => {
      const src = el.getAttribute("data-lightbox");
      const text = el.getAttribute("data-caption") || "";
      if (src && !seen.has(src)) {
        seen.add(src);
        gallery.push({ src, text });
      }
    });

    let currentIndex = 0;

    const showIndex = (idx) => {
      if (gallery.length === 0) return;
      currentIndex = (idx + gallery.length) % gallery.length;
      const item = gallery[currentIndex];
      img.src = item.src;
      img.alt = item.text;
      caption.textContent = `${item.text}  ·  ${currentIndex + 1} / ${gallery.length}`;
    };

    const close = () => {
      modal.hidden = true;
    };

    document.querySelectorAll("[data-lightbox]").forEach((el) => {
      el.addEventListener("click", () => {
        const src = el.getAttribute("data-lightbox");
        const text = el.getAttribute("data-caption") || "";
        if (!src) return;
        const found = gallery.findIndex((item) => item.src === src);
        if (found >= 0) {
          showIndex(found);
        } else {
          img.src = src;
          img.alt = text;
          caption.textContent = text;
        }
        modal.hidden = false;
      });
    });

    prevBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      showIndex(currentIndex - 1);
    });
    nextBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      showIndex(currentIndex + 1);
    });
    closeBtn?.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") showIndex(currentIndex - 1);
      if (e.key === "ArrowRight") showIndex(currentIndex + 1);
    });
  }

  function setupInteractions() {
    const header = document.getElementById("siteHeader");
    const menuBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");
    const scrim = document.getElementById("mobileNavScrim");

    const setMobileMenuOpen = (open) => {
      if (!menuBtn || !mobileNav) return;
      menuBtn.setAttribute("aria-expanded", String(open));
      mobileNav.hidden = !open;
      header?.classList.toggle("is-menu-open", open);
      if (scrim) scrim.hidden = !open;
    };

    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const expanded = menuBtn.getAttribute("aria-expanded") === "true";
        setMobileMenuOpen(!expanded);
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMobileMenuOpen(false));
      });
      scrim?.addEventListener("click", () => setMobileMenuOpen(false));
      window.addEventListener("resize", () => {
        if (window.innerWidth > 768) setMobileMenuOpen(false);
      });
    }
  }

  async function init() {
    applyReleaseConfig(DEFAULT_CONFIG);
    setupScrollEffects();
    setupThemePreviewSwitcher();
    setupLightbox();
    setupInteractions();

    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      try {
        const res = await fetch("./version.json", { cache: "no-store" });
        if (res.ok) {
          const remoteCfg = await res.json();
          applyReleaseConfig({ ...DEFAULT_CONFIG, ...remoteCfg });
        }
      } catch {
        // 本地 file:// 预览时保持默认配置
      }
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
