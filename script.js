window.LEAD_ENDPOINT = window.LEAD_ENDPOINT || "";

(function () {
  const form = document.getElementById("lead-form");
  const message = document.getElementById("form-message");
  const animated = document.querySelectorAll(".fade-up");
  const checkoutLink = document.getElementById("checkout-link");

  if (checkoutLink && checkoutLink.getAttribute("href") === "YOUR_STRIPE_CHECKOUT_URL") {
    checkoutLink.addEventListener("click", (event) => {
      event.preventDefault();
      alert("Replace YOUR_STRIPE_CHECKOUT_URL in index.html with your Stripe Payment Link or Checkout URL.");
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  animated.forEach((el) => observer.observe(el));

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());

    if (!payload.name?.trim() || !payload.email?.trim()) {
      setMessage("Please enter your name and email.", "error");
      return;
    }

    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    if (!emailLooksValid) {
      setMessage("Please enter a valid email address.", "error");
      return;
    }

    setMessage("Saving your access…", "success");

    try {
      const leadRecord = {
        ...payload,
        capturedAt: new Date().toISOString(),
      };

      const existing = JSON.parse(localStorage.getItem("aiRealityLeads") || "[]");
      existing.push(leadRecord);
      localStorage.setItem("aiRealityLeads", JSON.stringify(existing));
      localStorage.setItem("aiRealityCurrentLead", JSON.stringify(leadRecord));

      if (window.LEAD_ENDPOINT) {
        await fetch(window.LEAD_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(leadRecord),
        });
      }

      window.location.href = "thank-you.html";
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong. Try again or wire a real backend endpoint.", "error");
    }
  });

  function setMessage(text, state) {
    message.textContent = text;
    message.className = `form-message ${state}`;
  }
})();
