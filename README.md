# I Do Transportation - AI Chatbot Module (V5)

**Attention Antigravity (or any developer integrating this):**
This repository contains the standalone code for the "I Do Transportation" AI Chatbot Concierge. It has been extracted from the main frontend repository so you can easily inject it into any HTML page (e.g., the Admin Command Center or an updated frontend route) without hunting through 800 lines of code.

## Files
1.  **`chatbot.css`**: Contains all styling, including the "Clean Luxury" aesthetic and the V4 mobile-responsive full-screen takeover logic.
2.  **`chatbot.js`**: Contains the state machine logic.
3.  **`chatbot-injection.html`**: The exact HTML snippet needed to render the chat widget and launcher button.

## Critical Business Logic (Do Not Modify)
*   **Pricing Deflection:** The chatbot is hard-coded to *never* give pricing. If a user asks for pricing, inputs a number, or uses a `$` sign, the bot gracefully deflects and provides a deep link (`sms:`) to text the business owner directly.
*   **Lead Capture Webhook:** If a user asks for a quote, the bot asks for their name and a 10-digit phone number. It validates the number using Regex. Once validated, it calls `fireWebhook()` (which in production triggers a Make.com scenario that texts Chase the lead).

## How to Inject
To add this to any page:
1. Ensure `chatbot.css` and `chatbot.js` are linked in your document.
2. Paste the contents of `chatbot-injection.html` right before the closing `</body>` tag of your target page.

**Note:** The bot is currently configured to open automatically after 500ms for demo purposes (`setTimeout(() => toggleChat(), 500);` in `chatbot.js`). You may want to remove this in production so it doesn't annoy returning visitors.
