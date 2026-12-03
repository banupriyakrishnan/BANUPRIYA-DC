BANUPRIYA - DIGITAL BUSINESS CARD

START THE CARD
1. Install Node.js (LTS version) from https://nodejs.org
2. Open a terminal in this folder.
3. Type:  node server.js
4. Open http://localhost:4000 in your browser.
To stop it, press Ctrl+C in the terminal.

READ YOUR MESSAGES
Messages from the contact form are saved in messages.txt in this folder.
The file appears after the first message. Visitors cannot open it.

GET MESSAGES BY EMAIL
Each message is also emailed to bbabieunab@gmail.com by the free service
https://formsubmit.co. If it sends you an "Activate Form" email, click the
link in it once. Check the Spam folder too.

OPEN IT ON YOUR PHONE
"localhost" only works on this computer. To try the card on a phone that is
on the same Wi-Fi:
1. Type  ipconfig  in a terminal and find the "IPv4 Address".
2. On your phone, open http://THAT-ADDRESS:4000
   (allow Node.js on this computer if Windows Firewall asks).

To share the card with everyone, put these files on a web host that runs
Node.js. The Share button then uses your public link automatically.
Choose a host that keeps saved files, or messages.txt may
be erased when the server restarts.

CHANGE YOUR DETAILS
- Text, phone, email and address: index.html
- The saved contact file:         server.js (the VCARD part)
- Colours:                        the top of style.css
