const messagesDiv = document.getElementById('messages');
const inputField = document.getElementById('userInput');
const widget = document.getElementById('chat-widget');
const qrDiv = document.getElementById('quick-replies');
const toast = document.getElementById('webhook-toast');

// Webhook State Machine
let flowState = 'general';
let leadData = { name: '', phone: '' };

// Set to open by default for demo
setTimeout(() => toggleChat(), 500);

function toggleChat() {
  widget.classList.toggle('closed');
}

function addMessage(text, sender) {
  const msg = document.createElement('div');
  msg.className = `msg ${sender}`;
  msg.innerHTML = text;
  messagesDiv.appendChild(msg);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function sendQuickReply(text) {
  inputField.value = text;
  handleSend(new Event('submit'));
}

function handleSend(e) {
  e.preventDefault();
  const text = inputField.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  inputField.value = '';

  setTimeout(() => {
    processFlow(text);
  }, 800);
}

function processFlow(input) {
  const lowerInput = input.toLowerCase();

  // V4.1: Pricing & Budget Trap (Catching naked numbers, $, and keywords)
  const hasNumber = /\b\d{2,4}\b/.test(lowerInput);
  if (lowerInput.includes('budget') || lowerInput.includes('$') || lowerInput.includes('price') || lowerInput.includes('cost') || lowerInput.includes('how much') || lowerInput.includes('rent') || hasNumber) {
    addMessage(`Hey, we don't directly give pricing over the chat because every event is unique! But here is how you can contact our coordination team to get a custom quote as quickly as possible.<br><br>
    <a href="sms:9365550192?body=Hi%20IDO%20Team!%20I%20am%20chatting%20with%20your%20AI%20and%20want%20to%20get%20a%20pricing%20quote%20for%20an%20upcoming%20event." class="sms-button">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      Text Us to Get a Quick Quote
    </a>
    <div class="bot-question">If you have any other questions about our vehicles in the meantime, feel free to let me know!</div>`, 'bot');
    return;
  }

  // V4: Deflection Protocol (Competitor Spam)
  if (lowerInput.includes('competitor') || lowerInput.includes('houston limo') || lowerInput.includes('better than')) {
    addMessage(`We focus entirely on providing a flawless, 5-star experience for our own clients. I'd be happy to connect you with our coordination team to see if we are the perfect fit for your big day!<br>
    <div class="bot-question">Would you like me to send you the link to request a quote?</div>`, 'bot');
    return;
  }

  // Flow 2: Capturing Phone Number (V4 Spam Validation)
  if (flowState === 'awaiting_phone') {
    const digits = input.replace(/\D/g,'');
    if (digits.length >= 10 && digits.length <= 11) {
      leadData.phone = digits;
      flowState = 'complete';
      fireWebhook();
      // V5 Rewrite
      addMessage(`Got it! 🚀<br><br>I just securely transmitted your information to Chase's cell phone. He will text you shortly!<br>
      <div class="bot-question">Are there any specific venues you are trying to coordinate travel between?</div>`, 'bot');
    } else {
      addMessage(`Hmm, that doesn't look like a valid phone number. Could you provide a real 10-digit number so Chase can text you?`, 'bot');
    }
    return;
  }

  // Flow 1: Capturing Name
  if (flowState === 'awaiting_name') {
    leadData.name = input;
    flowState = 'awaiting_phone';
    // V5 Rewrite
    addMessage(`It is great to meet you, ${leadData.name}! To make this frictionless, what is the best cell phone number to reach you at? Our team will shoot you a quick text to gather the details for your quote.`, 'bot');
    return;
  }

  // Standard Trigger for Handoff
  if (lowerInput.includes('quote') || lowerInput.includes('book')) {
    flowState = 'awaiting_name';
    // V5 Rewrite
    addMessage(`I would love to get a quote started for you! 💍<br><br>Because pricing depends heavily on your exact route, hours, and group size, our human coordination team handles quotes personally to make sure you get the absolute best rate.<br>
    <div class="bot-question">What is your first and last name so I can get a file started for them?</div>`, 'bot');
    return;
  }
  
  // Fleet (V5 Rewrite)
  if (lowerInput.includes('car') || lowerInput.includes('fleet') || lowerInput.includes('van') || lowerInput.includes('vehicle')) {
    addMessage(`We specialize exclusively in luxury High-Top Ford Transit Vans. They are perfect for groups because they offer massive headroom (no crouching in wedding dresses or suits!) and are fully climate-controlled for the Texas heat. Depending on your group size, we can route multiple vans.<br>
    <div class="bot-question">Roughly how many passengers are you looking to accommodate?</div>`, 'bot');
    return;
  }

  // Airport (V5 Rewrite)
  if (lowerInput.includes('airport') || lowerInput.includes('iah') || lowerInput.includes('hou')) {
    addMessage(`Absolutely! We handle airport transfers across the Greater Houston area, including IAH, HOU, and private FBOs. We automatically track flights so you don't have to stress about delays, and our Transit vans have massive luggage capacity.<br>
    <div class="bot-question">Are you looking for a standard drop-off, or a pick-up with our inside "Meet and Greet" service?</div>`, 'bot');
    return;
  }

  // V5 Generic fallback
  addMessage(`That is a really great question! Since I'm still learning the specifics of every unique route, I want to make sure you get a 100% accurate answer. The quickest way to get an answer is to shoot a quick text to our human coordination team—they usually reply in minutes.<br><br>
  <a href="sms:9365550192?body=Hi%20IDO%20Team!%20I%20am%20chatting%20with%20your%20AI%20and%20had%20a%20question." class="sms-button">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      Text a Human Now
  </a>
  <div class="bot-question">Or, I can tell you about our fleet options right now!</div>`, 'bot');
}

function fireWebhook() {
  console.log("V4 Secured Webhook Fired:", leadData);
  // In production, this fires the Make.com SMS webhook.
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 4000);
}
