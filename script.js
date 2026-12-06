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
const MY_EMAIL = 'bbabieunab@gmail.com'; // form messages are emailed here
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

  // Name and contact are kept to a single line each.
  const oneLine = (field) => form.elements[field].value.replace(/\s+/g, ' ').trim();
  const name = oneLine('name');
  const contact = oneLine('contact');
  const message = form.elements.message.value.trim();

  if (!name || !contact || !message) {
    showFormStatus('Please fill in your name, your email or phone, and a message.', 'bad');
    submit.disabled = false;
    return;
  }

  // The free service formsubmit.co emails each message to me.
  const fields = new URLSearchParams({
    _subject: `Website message from ${name}`,
    _template: 'box',
    Name: name,
    Contact: contact,
    Message: message,
  });
  // If they gave an email address, the Reply button in Gmail answers them.
  if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(contact)) fields.set('_replyto', contact);

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${MY_EMAIL}`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: fields,
    });
    const reply = await response.json();
    if (String(reply.success) !== 'true') throw new Error(reply.message);
    showFormStatus('Message sent. Thank you, I will get back to you soon.', 'good');
    form.reset();
  } catch (error) {
    console.error(error);
    showFormStatus('Your message was not sent. Please try again, or call or email instead.', 'bad');
  }
  submit.disabled = false;
});
