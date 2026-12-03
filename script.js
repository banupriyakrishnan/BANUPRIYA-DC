// The address of this card, without any ?query or #hash.
const cardUrl = location.origin + location.pathname;

/* ---------- Share Card ---------- */
const shareStatus = document.getElementById('share-status');

document.getElementById('share').addEventListener('click', async () => {
  shareStatus.textContent = '';

  // Phones and some computers have a built-in share menu.
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url: cardUrl });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return; // the visitor closed the menu
    }
  }

  // Otherwise copy the link, or show it if copying is not allowed.
  try {
    await navigator.clipboard.writeText(cardUrl);
    shareStatus.textContent = 'Link copied.';
  } catch (error) {
    shareStatus.textContent = `Copy this link: ${cardUrl}`;
  }
});

/* ---------- Contact form ---------- */
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

function showFormStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = `form-status ${type}`;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault(); // stay on this page
  const submit = form.querySelector('button');
  submit.disabled = true;
  showFormStatus('Sending…', '');

  try {
    const response = await fetch('/contact', {
      method: 'POST',
      body: new URLSearchParams(new FormData(form)),
    });
    showFormStatus(await response.text(), response.ok ? 'good' : 'bad');
    if (response.ok) form.reset();
  } catch (error) {
    showFormStatus('Your message was not sent. Check your connection and try again.', 'bad');
  }
  submit.disabled = false;
});
