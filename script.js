/* ==========================================================================
   Capital Santa Maria — interações
   Edite só as três constantes abaixo quando os dados oficiais forem confirmados.
   ========================================================================== */

/** DDI + DDD + número, só dígitos. Vazio = modo demonstrativo. */
const WHATSAPP_NUMBER = "5561991965633";

/** URL completa do perfil oficial. Vazio = canal em confirmação. */
const INSTAGRAM_URL = "https://www.instagram.com/cfacsantamaria/";

/** Endereço publicado no anúncio oficial do polo. Vazio = em confirmação. */
const ENDERECO_OFICIAL = "Quadra AC 200, Bloco D, Santa Maria, DF";

(function () {
  "use strict";

  var waDigits = String(WHATSAPP_NUMBER).replace(/\D/g, "");
  var whatsappAtivo = waDigits.length >= 10 && waDigits.length <= 15;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".header");
  var menu = document.getElementById("menu");
  var toggle = document.querySelector(".nav-toggle");

  function scrollToId(id) {
    var target = document.querySelector(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  /* Cabeçalho ----------------------------------------------------------- */
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function closeMenu() {
    if (!menu || !toggle) return;
    menu.classList.remove("is-open");
    header.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("is-locked");
  }

  function openMenu() {
    menu.classList.add("is-open");
    header.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Fechar menu");
    document.body.classList.add("is-locked");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) closeMenu();
      else openMenu();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth >= 980) closeMenu();
  });

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href^='#']");
    if (!link) return;
    var id = link.getAttribute("href");
    if (!id || id.length < 2 || !document.querySelector(id)) return;
    event.preventDefault();
    closeMenu();
    scrollToId(id);
    if (id !== "#inicio") history.pushState(null, "", id);
  });

  /* Seção atual no menu ------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__list a"));
  var sections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);

  function setCurrent(id) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: "-40% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (section) { spy.observe(section); });

    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        reveal.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { reveal.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Categorias → formulário --------------------------------------------- */
  var select = document.getElementById("categoria");

  function syncCategories() {
    if (!select) return;
    var names = Array.prototype.map.call(document.querySelectorAll(".cat__name"), function (el) {
      return el.textContent.trim();
    }).filter(Boolean);
    var current = select.value;
    select.replaceChildren();
    select.add(new Option("Selecione", ""));
    names.forEach(function (name) { select.add(new Option(name, name)); });
    select.add(new Option("Ainda não sei", "Ainda não sei"));
    if (Array.prototype.some.call(select.options, function (option) { return option.value === current; })) {
      select.value = current;
    }
  }
  syncCategories();

  document.querySelectorAll("[data-vagas]").forEach(function (button) {
    button.addEventListener("click", function () {
      var card = button.closest(".cat");
      var name = card ? card.querySelector(".cat__name").textContent.trim() : "";
      if (select && Array.prototype.some.call(select.options, function (option) { return option.value === name; })) {
        select.value = name;
        clearField("categoria");
      }
      scrollToId("#matricula");
      window.setTimeout(function () {
        var nome = document.getElementById("nome");
        if (nome) nome.focus({ preventScroll: true });
      }, reduced ? 0 : 450);
    });
  });

  /* Accordion ----------------------------------------------------------- */
  document.querySelectorAll(".acc__item button").forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.closest(".acc__item");
      var willOpen = !item.classList.contains("is-open");
      item.parentElement.querySelectorAll(".acc__item").forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector("button").setAttribute("aria-expanded", "false");
        other.querySelector(".acc__panel").setAttribute("aria-hidden", "true");
      });
      if (willOpen) {
        item.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
        item.querySelector(".acc__panel").setAttribute("aria-hidden", "false");
      }
    });
  });

  /* Lightbox ------------------------------------------------------------ */
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  var dialog = document.getElementById("lightbox");
  var lightImg = document.getElementById("lightbox-img");
  var lightCap = document.getElementById("lightbox-cap");
  var lightCount = document.getElementById("lightbox-count");
  var lightIndex = 0;
  var lightTrigger = null;

  function showShot(index) {
    if (!shots.length) return;
    lightIndex = (index + shots.length) % shots.length;
    var source = shots[lightIndex].querySelector("img");
    lightImg.src = source.currentSrc || source.src;
    lightImg.alt = source.alt;
    lightCap.textContent = shots[lightIndex].getAttribute("data-caption") || source.alt;
    lightCount.textContent = (lightIndex + 1) + " / " + shots.length;
    if (!dialog.open) dialog.showModal();
  }

  if (dialog && typeof dialog.showModal === "function") {
    shots.forEach(function (shot, index) {
      shot.addEventListener("click", function () {
        lightTrigger = shot;
        showShot(index);
      });
    });
    dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector("[data-prev]").addEventListener("click", function () { showShot(lightIndex - 1); });
    dialog.querySelector("[data-next]").addEventListener("click", function () { showShot(lightIndex + 1); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      if (lightTrigger) lightTrigger.focus();
    });
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { event.preventDefault(); showShot(lightIndex + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); showShot(lightIndex - 1); }
    });
  }

  /* Contato oficial ----------------------------------------------------- */
  function formatSchoolPhone(digits) {
    if (digits.indexOf("55") === 0 && digits.length === 13) {
      return "+55 (" + digits.slice(2, 4) + ") " + digits.slice(4, 9) + "-" + digits.slice(9);
    }
    if (digits.indexOf("55") === 0 && digits.length === 12) {
      return "+55 (" + digits.slice(2, 4) + ") " + digits.slice(4, 8) + "-" + digits.slice(8);
    }
    return "+" + digits;
  }

  function fillSlot(slot, nodeBuilder) {
    document.querySelectorAll("[data-slot='" + slot + "']").forEach(function (el) {
      el.replaceChildren();
      nodeBuilder(el);
    });
  }

  fillSlot("whatsapp", function (el) {
    if (!whatsappAtivo) {
      el.textContent = "WhatsApp em confirmação.";
      return;
    }
    var link = document.createElement("a");
    link.href = "https://wa.me/" + waDigits;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = formatSchoolPhone(waDigits);
    el.append(document.createTextNode("WhatsApp: "), link);
  });

  fillSlot("instagram", function (el) {
    if (!/^https:\/\/.+/i.test(INSTAGRAM_URL)) {
      el.textContent = "Instagram em confirmação.";
      return;
    }
    var link = document.createElement("a");
    link.href = INSTAGRAM_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    var handle = INSTAGRAM_URL.replace(/\/+$/, "").split("/").filter(Boolean).pop();
    link.textContent = handle ? "@" + handle : "Instagram";
    el.append(link);
  });

  fillSlot("endereco", function (el) {
    el.textContent = ENDERECO_OFICIAL.trim() ? ENDERECO_OFICIAL.trim() : "Endereço oficial em confirmação.";
  });

  var floatBtn = document.getElementById("wa-float");
  if (floatBtn && whatsappAtivo) {
    var hello = encodeURIComponent("Olá, Capital Santa Maria. Quero saber sobre a matrícula.");
    floatBtn.href = "https://wa.me/" + waDigits + "?text=" + hello;
    floatBtn.target = "_blank";
    floatBtn.rel = "noopener noreferrer";
    floatBtn.setAttribute("aria-label", "Abrir WhatsApp da escolinha");
  }

  var demoNote = document.getElementById("form-demo");
  if (demoNote && whatsappAtivo) demoNote.hidden = true;

  var year = document.getElementById("ano");
  if (year) year.textContent = String(new Date().getFullYear());

  /* Formulário ---------------------------------------------------------- */
  var form = document.getElementById("matricula-form");
  if (!form) return;

  var tel = document.getElementById("whatsapp");
  var age = document.getElementById("idade");
  var result = document.getElementById("form-result");
  var summary = document.getElementById("form-errors");

  function onlyDigits(value) { return String(value).replace(/\D/g, ""); }

  function maskPhone(value) {
    var d = onlyDigits(value).slice(0, 11);
    if (!d) return "";
    if (d.length < 3) return "(" + d;
    if (d.length < 7) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }

  function clearField(name) {
    var input = form.elements[name];
    var error = document.getElementById("erro-" + name);
    if (!input) return;
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    var field = input.closest(".field");
    if (field) field.classList.remove("is-invalid");
    if (error) error.textContent = "";
  }

  function setFieldError(name, message) {
    var input = form.elements[name];
    var error = document.getElementById("erro-" + name);
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "erro-" + name);
    input.closest(".field").classList.add("is-invalid");
    error.textContent = message;
  }

  tel.addEventListener("input", function () {
    tel.value = maskPhone(tel.value);
    clearField("whatsapp");
  });
  age.addEventListener("input", function () {
    age.value = onlyDigits(age.value).slice(0, 2);
    clearField("idade");
  });
  ["nome", "categoria", "consentimento"].forEach(function (name) {
    form.elements[name].addEventListener("input", function () { clearField(name); });
    form.elements[name].addEventListener("change", function () { clearField(name); });
  });

  function validate() {
    var errors = [];
    ["nome", "whatsapp", "idade", "categoria", "consentimento"].forEach(clearField);

    var nome = form.nome.value.trim().replace(/\s+/g, " ");
    if (nome.length < 3 || !/[A-Za-zÀ-ÿ]/.test(nome)) {
      setFieldError("nome", "Informe o nome do responsável.");
      errors.push("Nome do responsável");
    }

    if (onlyDigits(tel.value).length !== 11) {
      setFieldError("whatsapp", "Informe um WhatsApp com DDD, no formato (61) 90000-0000.");
      errors.push("WhatsApp");
    }

    var idade = Number(age.value);
    if (!/^\d{1,2}$/.test(age.value) || idade < 5 || idade > 17) {
      setFieldError("idade", "A escolinha atende de 5 a 17 anos. A equipe confirma o enquadramento na categoria.");
      errors.push("Idade do atleta");
    }

    if (!select.value) {
      setFieldError("categoria", "Escolha uma categoria de interesse.");
      errors.push("Categoria de interesse");
    }

    if (!form.consentimento.checked) {
      setFieldError("consentimento", "É preciso autorizar o contato para seguir.");
      errors.push("Autorização de contato");
    }

    return { ok: errors.length === 0, errors: errors, nome: nome, idade: idade };
  }

  function buildMessage(data) {
    return [
      "Olá, Capital Santa Maria. Tenho interesse na matrícula.",
      "",
      "Responsável: " + data.nome,
      "WhatsApp: " + tel.value,
      "Idade do atleta: " + data.idade,
      "Categoria de interesse: " + select.value
    ].join("\n");
  }

  function showResult(message, mode, url) {
    result.hidden = false;
    result.replaceChildren();
    var lead = document.createElement("p");
    var pre = document.createElement("pre");
    pre.textContent = message;

    if (mode === "demo") {
      lead.innerHTML = "<strong>Mensagem pronta, só nesta tela.</strong> Nada foi enviado e nada foi armazenado.";
    } else if (mode === "blocked") {
      lead.textContent = "O navegador bloqueou a janela do WhatsApp. Use o link abaixo para abrir a mensagem.";
    } else {
      lead.textContent = "O WhatsApp foi aberto com a mensagem de interesse. Se a janela não apareceu, use o link abaixo.";
    }
    result.append(lead, pre);

    if (url) {
      var link = document.createElement("a");
      link.className = "link-line";
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Abrir WhatsApp";
      result.append(link);
    }

    var clear = document.createElement("button");
    clear.type = "button";
    clear.className = "form__clear";
    clear.textContent = "Limpar ficha";
    clear.addEventListener("click", function () {
      form.reset();
      result.hidden = true;
      result.replaceChildren();
      summary.hidden = true;
      ["nome", "whatsapp", "idade", "categoria", "consentimento"].forEach(clearField);
      form.nome.focus();
    });
    result.append(clear);
    result.focus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var check = validate();
    if (!check.ok) {
      summary.hidden = false;
      summary.textContent = "Revise: " + check.errors.join(", ") + ".";
      var first = form.querySelector("[aria-invalid='true']");
      if (first) first.focus();
      result.hidden = true;
      return;
    }

    summary.hidden = true;
    var message = buildMessage(check);
    if (!whatsappAtivo) {
      showResult(message, "demo");
      return;
    }

    var url = "https://wa.me/" + waDigits + "?text=" + encodeURIComponent(message);
    var opened = window.open(url, "_blank", "noopener");
    showResult(message, opened ? "live" : "blocked", url);
  });
})();
