STUDYSPACE + GEMINI AI TUTOR
============================

IMPORTANT: Do NOT paste your API key into study_hub.html, server.js, a public GitHub repository, or a chat. The server reads it from a Windows environment variable.

WHAT YOU NEED
-------------
- Node.js installed on your Windows computer (LTS version).
- Your Gemini API key.
- Internet connection while using the AI Tutor.

START ON WINDOWS
----------------
1. Extract this folder somewhere easy to find, such as your Desktop.
2. Open the folder.
3. Click the address bar in File Explorer, type powershell, and press Enter.
4. In the PowerShell window, enter this command, replacing PASTE_KEY_HERE with your own key:

   $env:GEMINI_API_KEY="PASTE_KEY_HERE"

5. Start the local website:

   node server.js

6. Keep that PowerShell window open. Open Chrome and visit:

   http://localhost:3000

7. Open “AI Tutor powered by Gemini”, type a topic, and click “Ask Gemini”.

NEXT TIME
---------
Open PowerShell in this folder, set the GEMINI_API_KEY variable again, and run node server.js. The variable set with $env: lasts only for that PowerShell window, which is safer than saving the key in the website files.

TROUBLESHOOTING
---------------
- “node is not recognized”: Node.js is not installed or Windows needs a restart after installation.
- “Gemini API key is not configured”: set the environment variable in the same PowerShell window before running node server.js.
- API errors: check that the key is valid and that the Gemini API is enabled for its Google project. Check usage limits and billing settings in Google AI Studio.
- If you double-click study_hub.html, the AI Tutor will not connect. Start server.js and open http://localhost:3000 instead.

PRIVACY AND COST
----------------
- The key stays in the local server process and is not included in the HTML sent to the browser.
- The server listens only on your own computer (127.0.0.1), not your home network or the public internet.
- Questions are sent to Google's Gemini API to generate answers. Avoid entering personal or confidential information.
- API usage may have limits or charges depending on your Google account and current plan. Check usage before using it a lot; ask a parent/guardian to review billing settings if needed.

MODEL
-----
Uses gemini-2.5-flash through Google's Gemini Developer API. Model availability and quotas can change.
