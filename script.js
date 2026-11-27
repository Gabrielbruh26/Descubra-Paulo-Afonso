// ========================================================
// UTILITÁRIO DE PERSISTÊNCIA SEGURA (LOCALSTORAGE)
// ========================================================
const storage = {
  get(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      // Ignora caso armazenamento esteja bloqueado no navegador
    }
  },
};

// ========================================================
// CONTROLE DO MENU RESPONSIVO MOBILE
// ========================================================
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

function closeMobileMenu() {
  if (!menuButton || !navigation) return;
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("click", (event) => {
    if (
      navigation.classList.contains("open") &&
      !navigation.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      closeMobileMenu();
      menuButton.focus();
    }
  });
}

// ========================================================
// MODAL ACESSÍVEL DE VISUALIZAÇÃO AMPLIADA DE FOTOS
// ========================================================
const imageDialog = document.querySelector("#image-dialog");
let lastFocusedBeforeDialog = null;

if (imageDialog) {
  const enlargedImage = imageDialog.querySelector("img");
  const dialogCaption = document.querySelector("#dialog-caption");
  const dialogCloseBtn = imageDialog.querySelector(".dialog-close");

  document.querySelectorAll(".gallery-item").forEach((button) => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      if (!image || !enlargedImage) return;

      lastFocusedBeforeDialog = button;
      enlargedImage.src = image.src;
      enlargedImage.alt = image.alt || "Visualização da atração de Paulo Afonso";
      if (dialogCaption) {
        dialogCaption.textContent = image.alt || "";
      }
      imageDialog.showModal();
      dialogCloseBtn?.focus();
    });
  });

  dialogCloseBtn?.addEventListener("click", () => imageDialog.close());

  imageDialog.addEventListener("click", (event) => {
    if (event.target === imageDialog) {
      imageDialog.close();
    }
  });

  imageDialog.addEventListener("close", () => {
    if (lastFocusedBeforeDialog && typeof lastFocusedBeforeDialog.focus === "function") {
      lastFocusedBeforeDialog.focus();
      lastFocusedBeforeDialog = null;
    }
  });
}

// ========================================================
// GERENCIADOR REUTILIZÁVEL DE FILTROS DE CATEGORIA
// ========================================================
function createCategoryFilter({
  buttonSelector,
  itemSelector,
  dataAttr,
  statusElement,
  labelMap,
  nounPlural,
}) {
  const buttons = Array.from(document.querySelectorAll(buttonSelector));
  const items = Array.from(document.querySelectorAll(itemSelector));
  if (buttons.length === 0 || items.length === 0) return () => {};

  function applyFilter(filterValue) {
    let visibleCount = 0;

    buttons.forEach((btn) => {
      const isMatch = btn.getAttribute(dataAttr) === filterValue;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    items.forEach((item) => {
      const category = item.getAttribute("data-category");
      const show = filterValue === "all" || category === filterValue;
      item.classList.toggle("is-hidden", !show);
      if (show) visibleCount += 1;
    });

    if (statusElement) {
      const categoryLabel = labelMap[filterValue] || filterValue;
      statusElement.textContent =
        filterValue === "all"
          ? `Exibindo todas as ${visibleCount} ${nounPlural}.`
          : `Filtro "${categoryLabel}": ${visibleCount} ${visibleCount === 1 ? "item exibido" : "itens exibidos"}.`;
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.getAttribute(dataAttr) || "all");
    });
  });

  return applyFilter;
}

const applyAttractionFilter = createCategoryFilter({
  buttonSelector: ".attraction-filter-btn",
  itemSelector: ".attraction-item",
  dataAttr: "data-attraction-filter",
  statusElement: document.querySelector("#atracoes-status"),
  labelMap: {
    all: "Todas",
    natureza: "Natureza & Ecoturismo",
    engenharia: "Engenharia & Patrimônio",
    cultura: "Cultura & Lazer",
  },
  nounPlural: "atrações turísticas",
});

const applyItineraryFilter = createCategoryFilter({
  buttonSelector: ".itinerary-filter-btn",
  itemSelector: ".itinerary-item",
  dataAttr: "data-filter",
  statusElement: document.querySelector("#roteiros-status"),
  labelMap: {
    all: "Todos",
    comer: "Onde Comer",
    descansar: "Onde Descansar",
    turismo: "Pontos Turísticos",
    prontos: "Roteiros Prontos",
  },
  nounPlural: "categorias de roteiro",
});

// ========================================================
// SCROLL-SPY: ATUALIZAÇÃO DO LINK ATIVO E ARIA-CURRENT
// ========================================================
const navLinks = document.querySelectorAll(".site-nav a[href^='#']");
const trackedSections = document.querySelectorAll(
  "section#inicio, section#atracoes, section#roteiros, section#sobre, section#referencias"
);

if (navLinks.length > 0 && trackedSections.length > 0) {
  const updateActiveNav = () => {
    const scrollPosition = window.scrollY + 130;

    trackedSections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPosition >= top && scrollPosition < top + height) {
        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${id}`;
          link.classList.toggle("active", isCurrent);
          if (isCurrent) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      }
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("load", updateActiveNav);
}

// ========================================================
// CENTRAL DE ACESSIBILIDADE INTEGRADA
// ========================================================
const a11yPanel = document.querySelector("#a11y-panel");
const a11yFab = document.querySelector("#a11y-toggle-btn");
const headerA11yBtn = document.querySelector("#header-a11y-btn");
const a11yCloseBtn = document.querySelector("#a11y-close-btn");

function setA11yPanelOpen(isOpen) {
  if (!a11yPanel) return;
  a11yPanel.hidden = !isOpen;
  a11yFab?.setAttribute("aria-expanded", String(isOpen));
  headerA11yBtn?.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    a11yCloseBtn?.focus();
  }
}

a11yFab?.addEventListener("click", () => {
  setA11yPanelOpen(a11yPanel.hidden);
});

headerA11yBtn?.addEventListener("click", () => {
  setA11yPanelOpen(a11yPanel.hidden);
});

a11yCloseBtn?.addEventListener("click", () => {
  setA11yPanelOpen(false);
  a11yFab?.focus();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && a11yPanel && !a11yPanel.hidden) {
    setA11yPanelOpen(false);
    a11yFab?.focus();
  }
});

// 1. Ampliação de Fonte
const fontScaleValue = document.querySelector("#font-scale-value");
let currentFontScale = Number(storage.get("pa-font-scale", "1"));
if (Number.isNaN(currentFontScale) || currentFontScale < 0.85 || currentFontScale > 1.6) {
  currentFontScale = 1;
}

function applyFontScale(scale) {
  currentFontScale = Math.min(1.6, Math.max(0.85, Number(scale.toFixed(2))));
  document.documentElement.style.setProperty("--font-scale", String(currentFontScale));
  if (fontScaleValue) {
    fontScaleValue.textContent = `${Math.round(currentFontScale * 100)}%`;
  }
  storage.set("pa-font-scale", currentFontScale);
}

applyFontScale(currentFontScale);

document.querySelector("#font-inc-btn")?.addEventListener("click", () => {
  applyFontScale(currentFontScale + 0.1);
});

document.querySelector("#font-dec-btn")?.addEventListener("click", () => {
  applyFontScale(currentFontScale - 0.1);
});

document.querySelector("#font-reset-btn")?.addEventListener("click", () => {
  applyFontScale(1);
});

// 2. Alto Contraste
const contrastBtn = document.querySelector("#contrast-btn");
let isHighContrast = storage.get("pa-high-contrast", "false") === "true";

function applyHighContrast(enabled) {
  isHighContrast = Boolean(enabled);
  document.body.classList.toggle("high-contrast", isHighContrast);
  contrastBtn?.setAttribute("aria-pressed", String(isHighContrast));
  storage.set("pa-high-contrast", isHighContrast);
}

applyHighContrast(isHighContrast);

contrastBtn?.addEventListener("click", () => {
  applyHighContrast(!isHighContrast);
});

// 3. Legendas Visuais (Fotos e Barra de Legendas ao Vivo)
const captionsBtn = document.querySelector("#captions-btn");
const liveCaptionBar = document.querySelector("#live-caption-bar");
const liveCaptionText = document.querySelector("#live-caption-text");
const liveCaptionClose = document.querySelector("#live-caption-close");
let areCaptionsEnabled = storage.get("pa-captions", "false") === "true";

// Injeta legendas visuais acessíveis abaixo das fotos que não possuem .gallery-caption
document.querySelectorAll(".gallery-item").forEach((button) => {
  if (button.querySelector(".gallery-caption")) return;
  const img = button.querySelector("img");
  if (!img || !img.alt) return;
  const captionSpan = document.createElement("span");
  captionSpan.className = "visual-caption";
  captionSpan.textContent = `Descrição: ${img.alt}`;
  button.appendChild(captionSpan);
});

function showLiveCaption(text) {
  if (!liveCaptionBar || !liveCaptionText) return;
  liveCaptionText.textContent = text;
  liveCaptionBar.hidden = false;
}

function applyCaptionsMode(enabled) {
  areCaptionsEnabled = Boolean(enabled);
  document.body.classList.toggle("show-captions", areCaptionsEnabled);
  captionsBtn?.setAttribute("aria-pressed", String(areCaptionsEnabled));
  storage.set("pa-captions", areCaptionsEnabled);

  if (areCaptionsEnabled) {
    showLiveCaption("Legendas visuais ativadas: descrições exibidas nas fotos e durante leitura/comandos de voz.");
  } else if (liveCaptionBar) {
    liveCaptionBar.hidden = true;
  }
}

applyCaptionsMode(areCaptionsEnabled);

captionsBtn?.addEventListener("click", () => {
  applyCaptionsMode(!areCaptionsEnabled);
});

liveCaptionClose?.addEventListener("click", () => {
  if (liveCaptionBar) liveCaptionBar.hidden = true;
});

// 4. Leitor em Voz Alta (Text-to-Speech via Web Speech API)
const ttsPlayBtn = document.querySelector("#tts-play-btn");
const ttsPauseBtn = document.querySelector("#tts-pause-btn");
const ttsStopBtn = document.querySelector("#tts-stop-btn");
const ttsClickBtn = document.querySelector("#tts-click-btn");
const synth = window.speechSynthesis || null;
let isClickToSpeakEnabled = false;
let isTtsActive = false;

function setTtsButtonsState(playing, paused = false) {
  isTtsActive = playing;
  if (ttsPlayBtn) ttsPlayBtn.disabled = playing && !paused;
  if (ttsPauseBtn) {
    ttsPauseBtn.disabled = !playing;
    ttsPauseBtn.textContent = paused ? "▶️ Continuar" : "⏸️ Pausar";
  }
  if (ttsStopBtn) ttsStopBtn.disabled = !playing;
}

function speakText(text) {
  if (!synth || !text.trim()) {
    showLiveCaption("Leitura em voz alta indisponível neste navegador.");
    return;
  }

  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.lang = "pt-BR";
  utterance.rate = 1;

  utterance.onstart = () => {
    setTtsButtonsState(true, false);
    if (areCaptionsEnabled || isTtsActive) {
      const preview = text.trim().length > 160 ? `${text.trim().slice(0, 157)}...` : text.trim();
      showLiveCaption(`Lendo: ${preview}`);
    }
  };

  utterance.onend = () => {
    setTtsButtonsState(false, false);
  };

  utterance.onerror = () => {
    setTtsButtonsState(false, false);
  };

  synth.speak(utterance);
}

function stopSpeaking() {
  if (synth) synth.cancel();
  setTtsButtonsState(false, false);
}

if (!synth) {
  if (ttsPlayBtn) ttsPlayBtn.disabled = true;
  if (ttsClickBtn) ttsClickBtn.disabled = true;
}

ttsPlayBtn?.addEventListener("click", () => {
  const mainContent = document.querySelector("#conteudo-principal");
  if (!mainContent) return;
  const visibleSections = Array.from(mainContent.querySelectorAll("h1, h2, h3, p, li"))
    .filter((el) => !el.closest(".is-hidden") && el.offsetParent !== null)
    .map((el) => el.textContent.trim())
    .filter(Boolean);
  speakText(visibleSections.join(". "));
});

ttsPauseBtn?.addEventListener("click", () => {
  if (!synth || !isTtsActive) return;
  if (synth.paused) {
    synth.resume();
    setTtsButtonsState(true, false);
  } else {
    synth.pause();
    setTtsButtonsState(true, true);
  }
});

ttsStopBtn?.addEventListener("click", stopSpeaking);

ttsClickBtn?.addEventListener("click", () => {
  isClickToSpeakEnabled = !isClickToSpeakEnabled;
  document.body.classList.toggle("tts-click-mode", isClickToSpeakEnabled);
  ttsClickBtn.setAttribute("aria-pressed", String(isClickToSpeakEnabled));
  if (isClickToSpeakEnabled) {
    showLiveCaption("Modo 'Ler bloco ao clicar' ativado. Clique em qualquer título ou parágrafo para ouvir.");
  }
});

document.querySelector("#conteudo-principal")?.addEventListener("click", (event) => {
  if (!isClickToSpeakEnabled) return;
  const target = event.target.closest("p, h1, h2, h3, h4, li");
  if (!target || event.target.closest("a, button")) return;
  speakText(target.textContent);
});

// 5 e 6. Transcrição Instantânea (Fala -> Texto) e Comandos de Voz
const SpeechRecognitionAPI =
  window.SpeechRecognition || window.webkitSpeechRecognition || null;

const sttToggleBtn = document.querySelector("#stt-toggle-btn");
const sttCopyBtn = document.querySelector("#stt-copy-btn");
const sttClearBtn = document.querySelector("#stt-clear-btn");
const sttOutput = document.querySelector("#stt-output");
const sttStatus = document.querySelector("#stt-status");
const voiceCmdBtn = document.querySelector("#voice-cmd-btn");
const voiceCmdStatus = document.querySelector("#voice-cmd-status");
const cmdManualForm = document.querySelector("#cmd-manual-form");
const cmdManualInput = document.querySelector("#cmd-manual-input");

let activeRecognition = null;
let recognitionMode = null; // "stt" | "cmd" | null
let keepListeningCmd = false;
let cmdRestartTimer = null;
let sttTranscriptBuffer = "";
let isBraveBrowser = false;

if (navigator.brave && typeof navigator.brave.isBrave === "function") {
  navigator.brave
    .isBrave()
    .then((result) => {
      isBraveBrowser = Boolean(result);
      updateVoiceSupportHints();
    })
    .catch(() => {});
}

function getSpeechEnvironmentNote() {
  if (window.location.protocol === "file:") {
    return "Aviso: o reconhecimento de voz via microfone do navegador não funciona em file://. Abra via http://localhost (Live Server) no Google Chrome, ou clique no campo e use Win + H (ditado do Windows).";
  }
  if (isBraveBrowser) {
    return "Aviso: o navegador Brave bloqueia o serviço de voz em nuvem (erro network). Use o Google Chrome para microfone direto, ou clique no campo e pressione Win + H no Windows.";
  }
  if (!SpeechRecognitionAPI) {
    return "Reconhecimento de voz direto não suportado neste navegador. Use o Google Chrome ou pressione Win + H no Windows dentro do campo de texto.";
  }
  return "";
}

function updateVoiceSupportHints() {
  const envNote = getSpeechEnvironmentNote();
  if (envNote && sttStatus) {
    sttStatus.textContent = envNote;
  }
}

updateVoiceSupportHints();

function stopVoiceRecognition() {
  keepListeningCmd = false;
  if (cmdRestartTimer) {
    window.clearTimeout(cmdRestartTimer);
    cmdRestartTimer = null;
  }
  if (activeRecognition) {
    const ref = activeRecognition;
    activeRecognition = null;
    recognitionMode = null;
    try {
      ref.abort();
    } catch {
      try {
        ref.stop();
      } catch {
        // Ignora erro se já estiver parado
      }
    }
  } else {
    recognitionMode = null;
  }
  if (sttToggleBtn) {
    sttToggleBtn.setAttribute("aria-pressed", "false");
    sttToggleBtn.textContent = "🎙️ Iniciar Transcrição";
  }
  if (voiceCmdBtn) {
    voiceCmdBtn.setAttribute("aria-pressed", "false");
    voiceCmdBtn.textContent = "🗣️ Ativar Comandos de Voz";
  }
}

function normalizePortuguese(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function handleVoiceCommand(rawText) {
  const cmd = normalizePortuguese(rawText);
  let feedback = `Comando reconhecido: "${rawText}".`;

  const scrollToSection = (id, label) => {
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
    feedback = `Navegando para ${label}.`;
  };

  if (!cmd) return;

  if (cmd.includes("topo") || cmd.includes("inicio") || cmd.includes("subir")) {
    scrollToSection("#inicio", "Início");
  } else if (cmd.includes("atracoes") || cmd.includes("atracao")) {
    scrollToSection("#atracoes", "Atrações Turísticas");
  } else if (cmd.includes("roteiros") || cmd.includes("roteiro")) {
    scrollToSection("#roteiros", "Roteiros");
  } else if (cmd.includes("sobre") || cmd.includes("historia")) {
    scrollToSection("#sobre", "Sobre Paulo Afonso");
  } else if (cmd.includes("referencia")) {
    scrollToSection("#referencias", "Referências de Pesquisa");
  } else if (cmd.includes("descer")) {
    window.scrollBy({ top: 450, behavior: "smooth" });
    feedback = "Rolando página para baixo.";
  } else if (cmd.includes("todas")) {
    applyAttractionFilter("all");
    scrollToSection("#atracoes", "Todas as atrações");
  } else if (cmd.includes("natureza")) {
    applyAttractionFilter("natureza");
    scrollToSection("#atracoes", "Natureza e Ecoturismo");
  } else if (cmd.includes("engenharia") || cmd.includes("patrimonio")) {
    applyAttractionFilter("engenharia");
    scrollToSection("#atracoes", "Engenharia e Patrimônio");
  } else if (cmd.includes("cultura") || cmd.includes("lazer")) {
    applyAttractionFilter("cultura");
    scrollToSection("#atracoes", "Cultura e Lazer");
  } else if (cmd.includes("comer") || cmd.includes("restaurante")) {
    applyItineraryFilter("comer");
    scrollToSection("#roteiros", "Onde Comer");
  } else if (cmd.includes("descansar") || cmd.includes("hotel")) {
    applyItineraryFilter("descansar");
    scrollToSection("#roteiros", "Onde Descansar");
  } else if (cmd.includes("pontos turisticos") || cmd.includes("turismo")) {
    applyItineraryFilter("turismo");
    scrollToSection("#roteiros", "Pontos Turísticos");
  } else if (cmd.includes("prontos")) {
    applyItineraryFilter("prontos");
    scrollToSection("#roteiros", "Roteiros Prontos");
  } else if (cmd.includes("todos")) {
    applyItineraryFilter("all");
    scrollToSection("#roteiros", "Todos os roteiros");
  } else if (cmd.includes("aumentar fonte") || cmd.includes("aumentar texto") || cmd === "aumentar") {
    applyFontScale(currentFontScale + 0.1);
    feedback = `Fonte ampliada para ${Math.round(currentFontScale * 100)}%.`;
  } else if (cmd.includes("diminuir fonte") || cmd.includes("diminuir texto") || cmd === "diminuir") {
    applyFontScale(currentFontScale - 0.1);
    feedback = `Fonte reduzida para ${Math.round(currentFontScale * 100)}%.`;
  } else if (cmd.includes("fonte normal") || cmd.includes("padrao")) {
    applyFontScale(1);
    feedback = "Fonte restaurada para 100%.";
  } else if (cmd.includes("contraste")) {
    applyHighContrast(cmd.includes("desativar") ? false : !isHighContrast);
    feedback = isHighContrast ? "Alto contraste ativado." : "Alto contraste desativado.";
  } else if (cmd.includes("legenda")) {
    applyCaptionsMode(!areCaptionsEnabled);
    feedback = areCaptionsEnabled ? "Legendas visuais ativadas." : "Legendas visuais desativadas.";
  } else if (cmd.includes("pausar") || cmd.includes("continuar")) {
    ttsPauseBtn?.click();
    feedback = synth?.paused ? "Leitura pausada." : "Leitura retomada.";
  } else if (cmd.includes("ler pagina") || cmd.includes("ler texto") || cmd === "ler") {
    ttsPlayBtn?.click();
    feedback = "Iniciando leitura em voz alta.";
  } else if (cmd.includes("parar")) {
    stopSpeaking();
    feedback = "Leitura interrompida.";
  } else if (cmd.includes("fechar")) {
    if (imageDialog?.open) imageDialog.close();
    setA11yPanelOpen(false);
    feedback = "Janelas fechadas.";
  } else {
    feedback = `Não entendi "${rawText}". Tente: "atrações", "roteiros", "natureza", "aumentar fonte" ou "alto contraste".`;
  }

  if (voiceCmdStatus) voiceCmdStatus.textContent = feedback;
  showLiveCaption(feedback);
}

function describeSpeechError(errorCode) {
  if (errorCode === "network") {
    if (window.location.protocol === "file:") {
      return "Erro de rede (network): abra a página via http://localhost (Live Server) no Google Chrome — arquivos locais file:// são bloqueados pelo reconhecimento de voz. Alternativa imediata: clique no campo e use Win + H (Windows).";
    }
    if (isBraveBrowser) {
      return "Erro de rede (network): o navegador Brave bloqueia o servidor de reconhecimento de voz. Use o Google Chrome ou o ditado nativo (Win + H) no campo de texto.";
    }
    return "Erro de rede (network): o navegador não conseguiu conectar ao servidor de voz em nuvem (verifique internet, VPN, bloqueadores ou use o Google Chrome em http://localhost/HTTPS). Alternativa: clique no campo e pressione Win + H (Windows).";
  }
  if (errorCode === "not-allowed" || errorCode === "service-not-allowed") {
    return "Permissão de microfone bloqueada. Autorize o microfone nas configurações do navegador.";
  }
  if (errorCode === "audio-capture") {
    return "Nenhum microfone foi encontrado no dispositivo.";
  }
  if (errorCode === "no-speech") {
    return "Nenhuma fala detectada. Tente falar mais perto do microfone.";
  }
  return `Erro no microfone (${errorCode}). Você pode usar o campo de texto ou Win + H no Windows.`;
}

function launchRecognitionInstance(mode) {
  const recognition = new SpeechRecognitionAPI();
  recognition.lang = "pt-BR";
  recognition.maxAlternatives = 1;
  // Em modo comando, sessões curtas (continuous=false) evitam quedas por timeout de stream
  recognition.continuous = mode === "stt";
  recognition.interimResults = mode === "stt";

  recognitionMode = mode;
  activeRecognition = recognition;
  let hadFatalError = false;

  if (mode === "stt" && sttToggleBtn) {
    sttToggleBtn.setAttribute("aria-pressed", "true");
    sttToggleBtn.textContent = "⏹️ Parar Transcrição";
    if (sttStatus) sttStatus.textContent = "Microfone ativo — fale em português.";
  } else if (mode === "cmd" && voiceCmdBtn) {
    voiceCmdBtn.setAttribute("aria-pressed", "true");
    voiceCmdBtn.textContent = "⏹️ Desativar Comandos";
    if (voiceCmdStatus) {
      voiceCmdStatus.textContent = "Microfone ativo! Diga um comando em português.";
    }
  }

  recognition.onresult = (event) => {
    if (mode === "stt") {
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          sttTranscriptBuffer = `${sttTranscriptBuffer} ${transcript}`.trim();
        } else {
          interimText += transcript;
        }
      }
      const combined = `${sttTranscriptBuffer} ${interimText}`.trim();
      if (sttOutput) {
        sttOutput.value = combined;
      }
      if (areCaptionsEnabled && combined) {
        showLiveCaption(combined);
      }
    } else if (mode === "cmd") {
      const lastResult = event.results[event.results.length - 1];
      if (lastResult && lastResult.isFinal) {
        handleVoiceCommand(lastResult[0].transcript);
      }
    }
  };

  recognition.onerror = (event) => {
    if (event.error === "no-speech" && mode === "cmd" && keepListeningCmd) {
      if (voiceCmdStatus) voiceCmdStatus.textContent = "Aguardando comando de voz...";
      return;
    }
    if (event.error === "aborted") {
      return;
    }
    hadFatalError = true;
    const errMsg = describeSpeechError(event.error);
    if (mode === "stt" && sttStatus) sttStatus.textContent = errMsg;
    if (mode === "cmd" && voiceCmdStatus) voiceCmdStatus.textContent = errMsg;
    showLiveCaption(errMsg);
    stopVoiceRecognition();
  };

  recognition.onend = () => {
    if (activeRecognition !== recognition) return;
    if (mode === "cmd" && keepListeningCmd && !hadFatalError) {
      cmdRestartTimer = window.setTimeout(() => {
        if (keepListeningCmd) {
          launchRecognitionInstance("cmd");
        }
      }, 250);
      return;
    }
    stopVoiceRecognition();
  };

  try {
    recognition.start();
  } catch {
    stopVoiceRecognition();
  }
}

function startRecognition(mode) {
  if (!SpeechRecognitionAPI) {
    const msg = getSpeechEnvironmentNote();
    if (mode === "stt" && sttStatus) sttStatus.textContent = msg;
    if (mode === "cmd" && voiceCmdStatus) voiceCmdStatus.textContent = msg;
    showLiveCaption(msg);
    return;
  }

  if (recognitionMode === mode) {
    stopVoiceRecognition();
    return;
  }

  stopVoiceRecognition();
  keepListeningCmd = mode === "cmd";
  launchRecognitionInstance(mode);
}

sttToggleBtn?.addEventListener("click", () => startRecognition("stt"));
voiceCmdBtn?.addEventListener("click", () => startRecognition("cmd"));

sttOutput?.addEventListener("input", () => {
  sttTranscriptBuffer = sttOutput.value;
});

sttCopyBtn?.addEventListener("click", async () => {
  const textToCopy = (sttOutput?.value || sttTranscriptBuffer || "").trim();
  if (!textToCopy || !navigator.clipboard) return;
  try {
    await navigator.clipboard.writeText(textToCopy);
    if (sttStatus) sttStatus.textContent = "Texto copiado para a área de transferência.";
    showLiveCaption("Texto transcrito copiado para a área de transferência.");
  } catch {
    if (sttStatus) sttStatus.textContent = "Não foi possível copiar automaticamente.";
  }
});

sttClearBtn?.addEventListener("click", () => {
  sttTranscriptBuffer = "";
  if (sttOutput) {
    sttOutput.value = "";
    sttOutput.focus();
  }
  if (sttStatus) sttStatus.textContent = "Transcrição limpa.";
});

cmdManualForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = cmdManualInput?.value?.trim();
  if (!value) return;
  handleVoiceCommand(value);
  cmdManualInput.value = "";
});
