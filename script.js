const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector("[data-nav-menu]");
const themeToggle = document.querySelector(".theme-toggle");
const revealItems = document.querySelectorAll(".reveal");
const lightboxLinks = document.querySelectorAll("[data-lightbox]");
const imageModal = document.querySelector("[data-image-modal]");
const modalImage = document.querySelector("[data-modal-image]");
const modalTitle = document.querySelector("#image-modal-title");
const modalCloseButtons = document.querySelectorAll("[data-modal-close]");
let lastFocusedElement = null;

const savedTheme = localStorage.getItem("bupo-theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 12);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 760) {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("bupo-theme", document.body.classList.contains("dark") ? "dark" : "light");
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item) => observer.observe(item));

function closeImageModal() {
  if (!imageModal) {
    return;
  }

  imageModal.classList.remove("open");
  imageModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  if (modalImage) {
    modalImage.src = "";
    modalImage.alt = "";
  }

  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

function openImageModal(link) {
  if (!imageModal || !modalImage || !modalTitle) {
    return;
  }

  const image = link.querySelector("img");
  const title = link.dataset.title || image?.alt || "Visualização do projeto";

  lastFocusedElement = document.activeElement;
  modalImage.src = link.href;
  modalImage.alt = image?.alt || title;
  modalTitle.textContent = title;
  imageModal.classList.add("open");
  imageModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  imageModal.querySelector(".image-modal__close").focus();
}

lightboxLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openImageModal(link);
  });
});

modalCloseButtons.forEach((button) => {
  button.addEventListener("click", closeImageModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && imageModal?.classList.contains("open")) {
    closeImageModal();
  }
});

document.querySelector(".contact-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector("button");
  const status = form.querySelector(".form-status");
  const originalText = button.textContent;

  button.textContent = "Enviando...";
  button.disabled = true;
  status.classList.remove("error");
  status.textContent = "";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Falha no envio");
    }

    status.textContent = "Mensagem enviada com sucesso. Em breve entraremos em contato.";
    form.reset();
  } catch (error) {
    status.classList.add("error");
    status.textContent = "Não foi possível enviar agora. Tente novamente em alguns instantes.";
  } finally {
    button.textContent = originalText;
    button.disabled = false;
  }
});
