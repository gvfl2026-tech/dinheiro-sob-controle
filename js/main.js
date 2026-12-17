/* =========================================================
   Dinheiro Sob Controle — configuração e comportamento da página
   ---------------------------------------------------------
   EDITE APENAS O BLOCO CONFIG ABAIXO.
   Campos deixados como null/"" ficam ocultos ou mostram um
   aviso de "a configurar" — nada é inventado.
   ========================================================= */
const CONFIG = {
  // Link do checkout (Hotmart, Kiwify, Eduzz, etc.). Ex.: "https://pay.exemplo.com/abc123"
  checkoutUrl: "https://pay.bilion.com.br/2d83496b-1d80-4277-8e05-478c2949d34b",

  // Abrir o checkout em nova aba?
  checkoutNewTab: false,

  // Repassar parâmetros UTM/rastreamento da URL da página para o checkout
  forwardQueryParams: true,

  // Preços — use números (ex.: 47 ou 47.9). Deixe null se não houver.
  price: 19.9,            // preço de venda (obrigatório para exibir o valor)
  priceFrom: null,        // preço "de" (riscado), somente se for real
  installments: null,     // ex.: { count: 12, value: 4.9 } → "ou 12x de R$ 4,90"

  // Valor individual de cada item (opcional; null = mostra apenas um ✓)
  itemValues: { ebook: null, bonus1: null, bonus2: null },

  // Garantia — informe o prazo em dias e, se quiser, o texto completo.
  guaranteeDays: 7,       // prazo de arrependimento do CDC (art. 49) para compras on-line
  guaranteeText: "Você tem 7 dias, a partir da compra, para conhecer o e-book e os bônus com calma. Se achar que o material não é para você, peça o reembolso integral pela plataforma de compra, sem precisar justificar.",

  // Pixel da Meta (Facebook/Instagram Ads). Cole só o número, ex.: "123456789012345"
  // Envia PageView ao abrir a página e InitiateCheckout ao clicar em comprar.
  metaPixelId: "942022625566594",

  // Links do rodapé
  links: { terms: "", privacy: "privacidade.html", contact: "mailto:gvfl2026@gmail.com" }
};

/* ---------- Pixel da Meta ---------- */
(function loadMetaPixel(id) {
  if (!id || !/^\d{6,20}$/.test(String(id))) return;
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq("init", String(id));
  window.fbq("track", "PageView");
})(CONFIG.metaPixelId);

(function () {
  "use strict";
  document.documentElement.classList.add("js");

  const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Checkout ---------- */
  function buildCheckoutUrl() {
    if (!CONFIG.checkoutUrl) return "";
    try {
      const url = new URL(CONFIG.checkoutUrl);
      if (CONFIG.forwardQueryParams) {
        new URLSearchParams(window.location.search).forEach((v, k) => {
          if (!url.searchParams.has(k)) url.searchParams.set(k, v);
        });
      }
      return url.toString();
    } catch (e) {
      console.warn("[Dinheiro Sob Controle] checkoutUrl inválido:", CONFIG.checkoutUrl);
      return "";
    }
  }

  const checkoutHref = buildCheckoutUrl();
  $$(".js-checkout").forEach((btn) => {
    if (checkoutHref) {
      btn.href = checkoutHref;
      if (CONFIG.checkoutNewTab) { btn.target = "_blank"; btn.rel = "noopener"; }
    } else {
      // Sem link configurado: os botões levam até a seção de oferta.
      btn.href = "#oferta";
    }
    btn.addEventListener("click", () => {
      // Gancho para pixel/analytics: window.dataLayer, fbq, etc.
      if (window.dataLayer) window.dataLayer.push({ event: "cta_click", cta: btn.dataset.cta });
      if (checkoutHref && typeof window.fbq === "function") {
        const data = { content_name: "Dinheiro Sob Controle", currency: "BRL" };
        if (typeof CONFIG.price === "number") data.value = CONFIG.price;
        window.fbq("track", "InitiateCheckout", data);
      }
    });
  });
  if (!checkoutHref) console.info("[Dinheiro Sob Controle] Defina CONFIG.checkoutUrl em js/main.js para ativar a compra.");

  /* ---------- Preço ---------- */
  const priceMain = document.querySelector('[data-price="main"]');
  const priceFrom = document.querySelector('[data-price="from"]');
  const priceTotal = document.querySelector('[data-price="total"]');
  const priceInst = document.querySelector('[data-price="installments"]');

  if (typeof CONFIG.price === "number") {
    priceMain.innerHTML = "<small>Acesso completo por</small>" + brl(CONFIG.price);
    if (typeof CONFIG.priceFrom === "number" && CONFIG.priceFrom > CONFIG.price) {
      priceFrom.innerHTML = "De <s>" + brl(CONFIG.priceFrom) + "</s> por:";
      priceFrom.hidden = false;
    }
    const inst = CONFIG.installments;
    if (inst && inst.count > 1 && typeof inst.value === "number") {
      priceInst.textContent = "ou " + inst.count + "x de " + brl(inst.value);
      priceInst.hidden = false;
    }
  } else {
    priceMain.innerHTML = '<span class="price-placeholder">Preço a definir — informe o valor em <code>CONFIG.price</code></span>';
  }

  const values = CONFIG.itemValues || {};
  let sum = 0, allValued = true;
  $$("[data-value]").forEach((el) => {
    const v = values[el.dataset.value];
    if (typeof v === "number") { el.textContent = brl(v); sum += v; }
    else allValued = false;
  });
  if (allValued && sum > 0 && typeof CONFIG.price === "number" && sum > CONFIG.price) {
    priceTotal.innerHTML = "Valor total dos materiais: <s>" + brl(sum) + "</s>";
    priceTotal.hidden = false;
  }

  /* ---------- Garantia ---------- */
  const gDays = CONFIG.guaranteeDays;
  const gText = document.querySelector('[data-guarantee="text"]');
  const gTitle = document.querySelector('[data-guarantee="title"]');
  const gNum = document.querySelector('[data-guarantee="seal-number"]');
  const gLabel = document.querySelector('[data-guarantee="seal-label"]');

  if (typeof gDays === "number" && gDays > 0) {
    gTitle.textContent = "Garantia de " + gDays + " dias";
    gNum.textContent = gDays;
    gLabel.textContent = gDays === 1 ? "DIA" : "DIAS";
    gText.textContent = CONFIG.guaranteeText ||
      "Acesse o e-book e os bônus com calma. Se, dentro de " + gDays + " dias, você sentir que o material não é para você, solicite o reembolso pelos canais da plataforma de compra.";
  } else if (CONFIG.guaranteeText) {
    gText.textContent = CONFIG.guaranteeText;
  } else {
    gText.innerHTML = 'Você tem <span class="placeholder">[prazo da garantia]</span> para conhecer o e-book e os bônus. <span class="placeholder">[Condições de reembolso — informe em CONFIG.guaranteeDays e CONFIG.guaranteeText]</span>';
  }

  /* ---------- Links do rodapé ---------- */
  $$("[data-link]").forEach((a) => {
    const href = CONFIG.links && CONFIG.links[a.dataset.link];
    if (href) a.href = href; else a.removeAttribute("href");
  });
  const ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Cabeçalho com borda ao rolar ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Animações de entrada ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- CTA fixo no celular ---------- */
  const sticky = document.querySelector(".sticky-cta");
  const hero = document.querySelector(".hero");
  const offer = document.getElementById("oferta");
  const finalCta = document.querySelector(".final-cta");
  if (sticky && "IntersectionObserver" in window) {
    const visible = new Set();
    const update = () => {
      const show = !visible.has(hero) && !visible.has(offer) && !visible.has(finalCta);
      sticky.classList.toggle("is-visible", show);
      sticky.setAttribute("aria-hidden", String(!show));
      sticky.querySelector("a").tabIndex = show ? 0 : -1;
    };
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      update();
    }, { threshold: 0 });
    [hero, offer, finalCta].forEach((el) => el && so.observe(el));
  }

  /* ---------- FAQ: um item aberto por vez ---------- */
  const faqs = $$(".faq-item");
  faqs.forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------- Visualizador de páginas ---------- */
  const lb = document.getElementById("lightbox");
  if (lb && typeof lb.showModal === "function") {
    const img = lb.querySelector("img");
    $$(".js-zoom").forEach((btn) => btn.addEventListener("click", () => {
      const thumb = btn.querySelector("img");
      img.src = btn.dataset.full;
      img.alt = thumb ? thumb.alt : "";
      lb.showModal();
    }));
    lb.querySelector(".lightbox-close").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  } else {
    $$(".js-zoom").forEach((btn) => btn.addEventListener("click", () => window.open(btn.dataset.full, "_blank", "noopener")));
  }
})();
