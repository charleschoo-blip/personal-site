const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
const button = form.querySelector("button");
const connected = !form.action.includes("YOUR_FORM_ID");
const label = connected ? "메시지 보내기" : "메일 앱으로 보내기";
button.textContent = label;
const fields = [...form.querySelectorAll("[required]")];

const messages = {
  name: "이름을 입력해 주십시오.",
  email: "올바른 이메일 주소를 입력해 주십시오. 예: name@example.com",
  message: "메시지를 입력해 주십시오.",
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

  if (!connected) {
    const { name, email, message } = Object.fromEntries(new FormData(form));
    const subject = encodeURIComponent(`[홈페이지 문의] ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
    setStatus(`메일 앱에서 전송을 눌러야 메시지가 보내집니다. 앱이 열리지 않으면 ${form.dataset.email}으로 직접 보내 주십시오.`);
    return;
  }

  button.disabled = true;
  button.textContent = "보내는 중…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Form service returned ${response.status}`);
    form.reset();
    setStatus("메시지가 전송되었습니다. 감사합니다.");
  } catch (error) {
    console.error(error);
    setStatus("메시지를 보내지 못했습니다. 다시 시도하시거나 위 이메일 주소로 보내 주십시오.", true);
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
});
