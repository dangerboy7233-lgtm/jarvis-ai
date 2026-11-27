JARVIS PERSONAL AI — READY PROJECT
==================================

Aapko sirf apni Gemini API key hosting par set karni hai. API key HTML mein nahi daalni.

1) API KEY BANAO
   https://aistudio.google.com/app/apikey
   Google AI Studio mein API key create/copy karein.

2) PROJECT GITHUB PAR UPLOAD KARO
   Is ZIP ko extract karein.
   GitHub par naya repository banayein.
   Is folder ke andar ki saari files upload karein (public folder samet).

3) RENDER PAR DEPLOY
   https://render.com/
   Login -> New -> Blueprint.
   Apna GitHub repository select karein.
   Render render.yaml ko read karke service banayega.
   GEMINI_API_KEY ke saamne apni key paste karein aur deploy karein.
   Model default gemini-3.8-flash set hai.

4) READY
   Deployment complete hone par Render URL open karein.
   JARVIS page khulega. Online AI pehle se selected hai.
   Test server button dabayein. Phir Hindi/English mein chat karein.

NOTE:
- API key sirf Render ke Environment Variables mein daalein.
- API key kisi ko share na karein, aur GitHub/HTML mein kabhi na daalein.
- Free hosting idle hone par sleep kar sakti hai; first request thodi slow ho sakti hai.
- Gemini API availability, quota aur billing Google account par depend karte hain.
- Voice input/output browser/device support aur microphone permission par depend karta hai.

TECH:
Single Node.js service serves the website and /api/chat on the same HTTPS domain.
Gemini key stays server-side. /health endpoint checks configuration.
