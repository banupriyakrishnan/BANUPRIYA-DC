// Digital business card server.
// Uses only Node.js built-in modules. Start it with:  node server.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const tls = require('tls');

// Trust the same security certificates as this computer does. Antivirus
// programs that scan web traffic need this.
if (tls.setDefaultCACertificates) {
  tls.setDefaultCACertificates([
    ...tls.getCACertificates('default'),
    ...tls.getCACertificates('system'),
  ]);
}

const PORT = process.env.PORT || 4000;
const MESSAGES_FILE = path.join(__dirname, 'messages.txt');
const MY_EMAIL = 'bbabieunab@gmail.com'; // form messages are emailed here
// FormSubmit links its activation to this address. If you change it,
// FormSubmit may email you a new activation link to click.
const FORM_ADDRESS = 'http://localhost:4000';
const MAX_FORM_BYTES = 20 * 1024; // refuse anything larger than 20 KB

// The only files visitors can open. Everything else, including
// messages.txt, stays private.
const PAGES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/script.js': ['script.js', 'text/javascript; charset=utf-8'],
};

// The contact file. vCard lines must end with \r\n, and commas inside a
// value are written as \, (typed here as \\,).
const VCARD = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:;Banupriya;;;',
  'FN:Banupriya',
  'TITLE:Web Developer & Website Builder',
  'TEL;TYPE=CELL:+918056862946',
  'EMAIL;TYPE=INTERNET:bbabieunab@gmail.com',
  'URL:https://www.instagram.com/banupriyakriz/',
  'ADR;TYPE=WORK:;;Mountain View Meadows\\, Kattabomman Street\\, Pallavaram;Chennai;Tamil Nadu;;India',
  'END:VCARD',
  '',
].join('\r\n');

// Send a plain text reply.
function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

// Send one of the files listed in PAGES.
function sendPage(res, [fileName, contentType]) {
  fs.readFile(path.join(__dirname, fileName), (error, content) => {
    if (error) {
      console.error(error);
      return sendText(res, 500, 'This page could not be loaded.');
    }
    res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
    res.end(content);
  });
}

// Email a form message to me, using the free service formsubmit.co.
// The visitor does not wait for this, and the message is already saved in
// messages.txt if it fails.
async function emailMessage(name, contact, message) {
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
      headers: { Accept: 'application/json', Origin: FORM_ADDRESS, Referer: `${FORM_ADDRESS}/` },
      body: fields,
      signal: AbortSignal.timeout(30000),
    });
    const reply = await response.text();
    if (!reply.includes('"success":"true"')) throw new Error(reply.slice(0, 300));
    console.log(`Message passed to FormSubmit for ${MY_EMAIL}`);
  } catch (error) {
    console.error('Email not sent, see messages.txt.', error.message, error.cause?.code || '');
  }
}

// Read the contact form, check it, and add it to messages.txt.
function receiveMessage(req, res) {
  const chunks = [];
  let size = 0;

  req.on('data', (chunk) => {
    size += chunk.length;
    if (size <= MAX_FORM_BYTES) chunks.push(chunk);
  });

  req.on('end', () => {
    if (size > MAX_FORM_BYTES) {
      return sendText(res, 413, 'Your message is too long. Please shorten it and try again.');
    }

    const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
    // Name and contact are kept to a single line each.
    const oneLine = (field) => (form.get(field) || '').replace(/\s+/g, ' ').trim();
    const name = oneLine('name');
    const contact = oneLine('contact');
    const message = (form.get('message') || '').trim();

    if (!name || !contact || !message) {
      return sendText(res, 400, 'Please fill in your name, your email or phone, and a message.');
    }

    const date = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
    });

    const entry = [
      `Date:    ${date}`,
      `Name:    ${name}`,
      `Contact: ${contact}`,
      'Message:',
      // Indenting keeps each message clearly separate from the next entry.
      ...message.split(/\r\n|\r|\n/).map((line) => `  ${line}`),
      '----------------------------------------',
      '',
    ].join('\n');

    fs.appendFile(MESSAGES_FILE, entry, (error) => {
      if (error) {
        console.error(error);
        return sendText(res, 500, 'Your message could not be saved. Please call or email instead.');
      }
      sendText(res, 200, 'Message sent. Thank you, I will get back to you soon.');
      emailMessage(name, contact, message);
    });
  });
}

const server = http.createServer((req, res) => {
  const route = req.url.split('?')[0];

  if (route === '/contact') {
    if (req.method === 'POST') return receiveMessage(req, res);
    res.setHeader('Allow', 'POST');
    return sendText(res, 405, 'Please use the contact form to send a message.');
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return sendText(res, 405, 'Method not allowed.');
  }

  if (route === '/vcard') {
    res.writeHead(200, {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Banupriya.vcf"',
    });
    return res.end(VCARD);
  }

  if (Object.hasOwn(PAGES, route)) return sendPage(res, PAGES[route]);

  sendText(res, 404, 'Page not found.');
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Close the other program and try again.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Your card is ready: http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop.');
});
