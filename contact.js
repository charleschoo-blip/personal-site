const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
const button = form.querySelector("button");
const fields = [...form.querySelectorAll("[required]")];

const messages = {
  name: "Enter your name.",
  email: "Enter a valid email address, like name@example.com.",
  message: "Write a message.",
};

// Without JavaScript the browser's own validation still applies.
form.noValidate = true;

function check(field) {
  const ok = field.validity.valid && field.value.trim() !== "";
  field.setAttribute("aria-invalid", String(!ok));
  document.getElementById(`${field.id}-error`).textContent = ok ? "" : messages[field.id];
  return ok;
}

function setStatus(text, bad = false) {
  status.textContent = text;
  status.classList.toggle("bad", bad);
}

for (const field of fields) {
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") check(field);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("");

  const invalid = fields.filter((field) => !check(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }

  if (form.action.includes("YOUR_FORM_ID")) {
    setStatus("This form isn’t connected yet, so your message was not sent.", true);
    return;
  }

  button.disabled = true;
  button.textContent = "Sending…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Form service returned ${response.status}`);
    form.reset();
    setStatus("Thanks, your message was sent.");
  } catch (error) {
    console.error(error);
    setStatus("Your message couldn’t be sent. Try again, or use the email address above.", true);
  } finally {
    button.disabled = false;
    button.textContent = "Send message";
  }
});
