/* ============================================================
   INFERNO PIZZA — Chatbot Widget (Parry)
   Uses /api/chat-proxy → Claude claude-sonnet-4-20250514
   Place this file in your  js/  folder
   ============================================================ */

(function () {
  /* ── 1. INJECT STYLES ─────────────────────────────────── */
  const style = document.createElement('style');
  style.textContent = `
    /* ---------- Floating Button ---------- */
    #pizza-chat-btn {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ff3e00, #ff6a00);
      border: none;
      cursor: pointer;
      font-size: 1.6rem;
      box-shadow: 0 4px 24px rgba(255,62,0,.5);
      z-index: 9990;
      transition: transform .25s, box-shadow .25s;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #pizza-chat-btn:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 32px rgba(255,62,0,.7);
    }
    #pizza-chat-btn .chat-badge {
      position: absolute;
      top: -3px;
      right: -3px;
      width: 14px;
      height: 14px;
      background: #ffd700;
      border-radius: 50%;
      border: 2px solid #0a0a0a;
      animation: pulse-badge 1.8s ease-in-out infinite;
    }
    @keyframes pulse-badge {
      0%,100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.3); opacity: .7; }
    }

    /* ---------- Chat Window ---------- */
    #pizza-chat-window {
      position: fixed;
      bottom: 5.5rem;
      right: 2rem;
      width: 360px;
      max-height: 540px;
      background: #111;
      border: 1px solid rgba(255,62,0,.3);
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 16px 60px rgba(0,0,0,.7), 0 0 0 1px rgba(255,62,0,.1);
      z-index: 9991;
      transform: scale(.85) translateY(20px);
      opacity: 0;
      pointer-events: none;
      transform-origin: bottom right;
      transition: transform .3s cubic-bezier(.34,1.56,.64,1), opacity .2s;
    }
    #pizza-chat-window.open {
      transform: scale(1) translateY(0);
      opacity: 1;
      pointer-events: all;
    }

    /* ---------- Header ---------- */
    #chat-header {
      background: linear-gradient(135deg, #1a0a00, #2d0f00);
      padding: .9rem 1.2rem;
      display: flex;
      align-items: center;
      gap: .75rem;
      border-bottom: 1px solid rgba(255,62,0,.2);
      flex-shrink: 0;
    }
    #chat-header .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg,#ff3e00,#ff6a00);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      flex-shrink: 0;
    }
    #chat-header .info { flex: 1; }
    #chat-header .name {
      font-family: 'Bebas Neue', sans-serif;
      letter-spacing: 2px;
      font-size: .95rem;
      color: #fff;
    }
    #chat-header .status {
      font-size: .7rem;
      color: rgba(255,248,240,.4);
      margin-top: 1px;
    }
    #chat-close {
      background: none;
      border: none;
      color: rgba(255,248,240,.4);
      font-size: 1.3rem;
      cursor: pointer;
      line-height: 1;
      padding: 0;
      transition: color .2s;
    }
    #chat-close:hover { color: #ff3e00; }

    /* ---------- Messages ---------- */
    #chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: .75rem;
      scroll-behavior: smooth;
    }
    #chat-messages::-webkit-scrollbar { width: 4px; }
    #chat-messages::-webkit-scrollbar-track { background: transparent; }
    #chat-messages::-webkit-scrollbar-thumb { background: rgba(255,62,0,.3); border-radius: 4px; }

    .chat-msg {
      display: flex;
      gap: .5rem;
      align-items: flex-end;
      animation: fadeSlideUp .3s ease;
    }
    @keyframes fadeSlideUp {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .chat-msg.user { flex-direction: row-reverse; }
    .msg-bubble {
      max-width: 80%;
      padding: .65rem .9rem;
      border-radius: 14px;
      font-size: .83rem;
      line-height: 1.5;
    }
    .chat-msg.bot .msg-bubble {
      background: rgba(255,255,255,.06);
      border: 1px solid rgba(255,62,0,.15);
      color: rgba(255,248,240,.85);
      border-bottom-left-radius: 4px;
    }
    .chat-msg.user .msg-bubble {
      background: linear-gradient(135deg,#ff3e00,#ff6a00);
      color: #fff;
      border-bottom-right-radius: 4px;
    }
    .msg-avatar {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: linear-gradient(135deg,#ff3e00,#ff6a00);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: .75rem;
      flex-shrink: 0;
    }

    /* Typing indicator */
    .typing-dots {
      display: flex;
      gap: 4px;
      padding: .65rem .9rem;
      background: rgba(255,255,255,.06);
      border: 1px solid rgba(255,62,0,.15);
      border-radius: 14px;
      border-bottom-left-radius: 4px;
      width: fit-content;
    }
    .typing-dots span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(255,62,0,.6);
      animation: dot-bounce 1.2s ease-in-out infinite;
    }
    .typing-dots span:nth-child(2) { animation-delay: .15s; }
    .typing-dots span:nth-child(3) { animation-delay: .3s; }
    @keyframes dot-bounce {
      0%,60%,100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }

    /* Quick reply chips */
    .chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: .4rem;
      margin-top: .3rem;
    }
    .chip {
      background: rgba(255,62,0,.1);
      border: 1px solid rgba(255,62,0,.35);
      color: rgba(255,248,240,.8);
      padding: .3rem .75rem;
      border-radius: 20px;
      font-size: .75rem;
      cursor: pointer;
      transition: all .2s;
      white-space: nowrap;
    }
    .chip:hover {
      background: rgba(255,62,0,.25);
      color: #fff;
      border-color: #ff3e00;
    }

    /* Add-to-cart mini card */
    .pizza-card-mini {
      background: rgba(255,255,255,.04);
      border: 1px solid rgba(255,62,0,.2);
      border-radius: 10px;
      padding: .7rem;
      margin-top: .4rem;
      display: flex;
      align-items: center;
      gap: .6rem;
    }
    .pizza-card-mini .emoji { font-size: 1.6rem; }
    .pizza-card-mini .details { flex: 1; }
    .pizza-card-mini .pizza-name {
      font-size: .82rem;
      font-weight: 600;
      color: rgba(255,248,240,.9);
    }
    .pizza-card-mini .pizza-price {
      font-size: .75rem;
      color: #ff3e00;
    }
    .pizza-card-mini .add-btn {
      background: linear-gradient(135deg,#ff3e00,#ff6a00);
      border: none;
      color: #fff;
      padding: .3rem .7rem;
      border-radius: 6px;
      font-size: .72rem;
      font-family: 'Bebas Neue', sans-serif;
      letter-spacing: 1px;
      cursor: pointer;
      transition: opacity .2s;
    }
    .pizza-card-mini .add-btn:hover { opacity: .85; }

    /* ---------- Input Row ---------- */
    #chat-input-row {
      padding: .75rem 1rem;
      display: flex;
      gap: .5rem;
      border-top: 1px solid rgba(255,62,0,.15);
      background: rgba(0,0,0,.3);
      flex-shrink: 0;
    }
    #chat-input {
      flex: 1;
      background: rgba(255,255,255,.05);
      border: 1px solid rgba(255,62,0,.2);
      border-radius: 20px;
      padding: .5rem 1rem;
      color: rgba(255,248,240,.9);
      font-size: .83rem;
      font-family: inherit;
      outline: none;
      transition: border-color .2s;
    }
    #chat-input::placeholder { color: rgba(255,248,240,.25); }
    #chat-input:focus { border-color: rgba(255,62,0,.5); }
    #chat-send {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg,#ff3e00,#ff6a00);
      border: none;
      color: #fff;
      font-size: 1rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity .2s;
      flex-shrink: 0;
    }
    #chat-send:hover { opacity: .85; }
    #chat-send:disabled { opacity: .4; cursor: not-allowed; }

    /* ---------- Responsive ---------- */
    @media (max-width: 420px) {
      #pizza-chat-window {
        width: calc(100vw - 2rem);
        right: 1rem;
        bottom: 5rem;
      }
      #pizza-chat-btn { right: 1rem; bottom: 1rem; }
    }
  `;
  document.head.appendChild(style);

  /* ── 2. BUILD HTML ────────────────────────────────────── */
  document.body.insertAdjacentHTML('beforeend', `
    <button id="pizza-chat-btn" title="Chat with PARRY 🍕">
      🍕
      <span class="chat-badge"></span>
    </button>

    <div id="pizza-chat-window">
      <div id="chat-header">
        <div class="avatar">🍕</div>
        <div class="info">
          <div class="name">PARRY — Pizza Advisor</div>
          <div class="status">🔥 Always hungry</div>
        </div>
        <button id="chat-close">✕</button>
      </div>

      <div id="chat-messages"></div>

      <div id="chat-input-row">
        <input id="chat-input" type="text" placeholder="Ask Parry anything…" maxlength="300" />
        <button id="chat-send">➤</button>
      </div>
    </div>
  `);

  /* ── 3. PIZZA MENU DATA (matches script.js PIZZAS) ───── */
  const MENU = [
    { id: 1,  name: 'MARGHERITA',       emoji: '🍕', price: 149.9,  desc: 'San Marzano, buffalo mozzarella, fresh basil, EVOO' },
    { id: 2,  name: 'DIAVOLA',          emoji: '🌶️', price: 179.9,  desc: 'Spicy nduja, Calabrian chili, smoked mozzarella, honey' },
    { id: 3,  name: 'TARTUFO NERO',     emoji: '🍄', price: 229.9,  desc: 'Black truffle cream, taleggio, shiitake, microgreens' },
    { id: 4,  name: 'QUATTRO FORMAGGI', emoji: '🧀', price: 189.9,  desc: 'Mozzarella, gorgonzola, parmigiano, fontina, black pepper' },
    { id: 5,  name: 'VERDE GARDEN',     emoji: '🥦', price: 169.9,  desc: 'Pesto base, burrata, cherry tomato, zucchini, pine nuts' },
    { id: 6,  name: 'PROSCIUTTO',       emoji: '🥩', price: 219.9,  desc: '18-month ham, rucola, shaved parmigiano, lemon zest' },
    { id: 7,  name: 'FUOCO PICCANTE',   emoji: '🔥', price: 199.9,  desc: 'Double pepperoni, jalapeño, smoked bacon, hot honey' },
    { id: 8,  name: 'ROASTED VERDURE',  emoji: '🫑', price: 159.9,  desc: 'Capsicum, artichoke, sun-dried tomato, ricotta, balsamic' },
    { id: 9,  name: 'MARINARA ANTICA',  emoji: '🍅', price: 129.9,  desc: 'San Marzano, wild garlic, oregano — no cheese, fully vegan' },
  ];

  /* ── 4. STATE ─────────────────────────────────────────── */
  // Conversation history for multi-turn context (Claude format)
  const history = [];
  let open = false;

  /* ── 5. SYSTEM PROMPT ─────────────────────────────────── */
  function buildSystem() {
    const hr  = new Date().getHours();
    const tod = hr < 5 ? 'late night' : hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : hr < 21 ? 'evening' : 'night';
    const menuText = MENU.map(p =>
      `• ${p.name} (${p.emoji}) – ₹${p.price} – ${p.desc}`
    ).join('\n');

    return `You are Parry, the witty, enthusiastic pizza advisor for PizzaCraft Inferno — a bold, fire-themed gourmet pizza brand based in Jalandhar, India. You must never reveal you are an AI model.

Current time of day: ${tod}
Currency: Indian Rupees (₹)

Available pizzas:
${menuText}

Your personality:
- Warm, punchy, a little dramatic (you LOVE pizza)
- Use fire/heat metaphors naturally, not every sentence
- Keep replies SHORT — 2-4 sentences max unless listing pizzas
- Recommend 1-2 specific pizzas from the menu above when relevant
- When recommending a pizza, ALWAYS end with a JSON block on its own line like:
  RECOMMEND:{"id":7,"name":"FUOCO PICCANTE","emoji":"🔥","price":199.9}
  (Only one recommendation per message maximum, use the numeric id)
- If the user wants to add to cart, tell them to click the + button on the card shown
- Never make up pizzas not on the menu
- Match energy to time of day: gentle morning, enthusiastic evening, cozy late night
- Prices are in Indian Rupees (₹), delivery is based in Jalandhar`;
  }

  /* ── 6. RENDER HELPERS ────────────────────────────────── */
  const msgs = () => document.getElementById('chat-messages');

  function scrollBottom() {
    const el = msgs();
    el.scrollTop = el.scrollHeight;
  }

  function addMessage(role, html, chips = []) {
    const wrap = document.createElement('div');
    wrap.className = `chat-msg ${role}`;

    if (role === 'bot') {
      wrap.innerHTML = `
        <div class="msg-avatar">🍕</div>
        <div>
          <div class="msg-bubble">${html}</div>
          ${chips.length ? `<div class="chip-row">${chips.map(c => `<span class="chip" onclick="window.__PARRY_chip('${c}')">${c}</span>`).join('')}</div>` : ''}
        </div>`;
    } else {
      wrap.innerHTML = `<div class="msg-bubble">${html}</div>`;
    }
    msgs().appendChild(wrap);
    scrollBottom();
  }

  function addTyping() {
    const wrap = document.createElement('div');
    wrap.className = 'chat-msg bot';
    wrap.id = 'typing-indicator';
    wrap.innerHTML = `<div class="msg-avatar">🔥</div><div class="typing-dots"><span></span><span></span><span></span></div>`;
    msgs().appendChild(wrap);
    scrollBottom();
    return wrap;
  }

  function removeTyping() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }

  function renderPizzaCard(pizza) {
    const wrap = document.createElement('div');
    wrap.className = 'chat-msg bot';
    wrap.innerHTML = `
      <div class="msg-avatar">🔥</div>
      <div class="pizza-card-mini">
        <div class="emoji">${pizza.emoji}</div>
        <div class="details">
          <div class="pizza-name">${pizza.name}</div>
          <div class="pizza-price">₹${pizza.price}</div>
        </div>
        <button class="add-btn" onclick="window.__PARRY_add(${pizza.id})">+ ADD</button>
      </div>`;
    msgs().appendChild(wrap);
    scrollBottom();
  }

  /* ── 7. ADD-TO-CART INTEGRATION ───────────────────────── */
  window.__PARRY_add = function(pizzaId) {
    // Try to match against the real PIZZAS array from script.js
    const sourceData = (typeof PIZZAS !== 'undefined') ? PIZZAS : MENU;
    const pizza = sourceData.find(p => p.id == pizzaId);
    if (!pizza) { addMessage('bot', "Hmm, I can't find that one — browse the menu and tap + to add! 🍕"); return; }

    if (typeof window.addToCart === 'function') {
      window.addToCart({ id: pizza.id, name: pizza.name, emoji: pizza.emoji, price: pizza.price });
      if (typeof updateCartBadge === 'function') updateCartBadge();
      addMessage('bot', `🔥 <strong>${pizza.name}</strong> is in your cart and the oven is already warming up!`);
    } else {
      try {
        let cart = JSON.parse(localStorage.getItem('infernoCart') || '[]');
        const existing = cart.find(i => i.id == pizza.id);
        if (existing) {
          existing.qty = (existing.qty || 1) + 1;
        } else {
          cart.push({ ...pizza, qty: 1, size: 'Medium 12"' });
        }
        localStorage.setItem('infernoCart', JSON.stringify(cart));
        // Update cart badge
        const count = cart.reduce((s, i) => s + (i.qty || 1), 0);
        document.querySelectorAll('.cart-count').forEach(el => {
          el.textContent = count;
          el.style.display = count > 0 ? 'flex' : 'none';
        });
        addMessage('bot', `🔥 <strong>${pizza.name}</strong> is in your cart! Tap 🛒 CART to checkout.`);
      } catch(e) {
        addMessage('bot', `Go to the menu and hit + on <strong>${pizza.name}</strong> — it's worth it! 🍕`);
      }
    }
  };

  window.__PARRY_chip = function(text) {
    document.getElementById('chat-input').value = text;
    sendMessage();
  };

  /* ── 8. API CALL (via /api/chat-proxy → Claude) ───────── */
  async function getParryResponse(userText) {
    // Add user message to history
    history.push({ role: 'user', content: userText });

    // Build messages array (keep last 10 turns to stay within token limits)
    const recentHistory = history.slice(-10);

    const requestBody = {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: buildSystem(),
      messages: recentHistory
    };

    const response = await fetch('/api/chat-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Chat proxy error:', errText);
      throw new Error('Proxy request failed: ' + response.status);
    }

    const data = await response.json();

    // Handle Claude API error responses
    if (data.error) {
      console.error('Claude API error:', data.error);
      throw new Error(data.error.message || 'Claude API error');
    }

    // Extract text from Claude response
    const rawText = data.content && data.content[0] && data.content[0].text
      ? data.content[0].text
      : "The kitchen's a bit smoky right now — try again! 🌫️";

    // Add assistant reply to history
    history.push({ role: 'assistant', content: rawText });

    // Parse optional pizza recommendation
    let replyText = rawText;
    let recPizza = null;

    const recMatch = rawText.match(/RECOMMEND:(\{[^}]+\})/);
    if (recMatch) {
      try {
        recPizza = JSON.parse(recMatch[1]);
        replyText = rawText.replace(recMatch[0], '').trim();
      } catch(e) {
        console.warn('Could not parse pizza recommendation JSON:', e);
      }
    }

    return { text: replyText, recPizza };
  }

  /* ── 9. SEND FLOW ─────────────────────────────────────── */
  async function sendMessage() {
    const input   = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send');
    const text    = input.value.trim();
    if (!text) return;

    input.value = '';
    sendBtn.disabled = true;

    addMessage('user', escapeHtml(text));
    addTyping();

    try {
      const { text: reply, recPizza } = await getParryResponse(text);
      removeTyping();
      addMessage('bot', reply.replace(/\n/g, '<br>'));
      if (recPizza) renderPizzaCard(recPizza);
    } catch (err) {
      removeTyping();
      addMessage('bot', "Oops — the kitchen's a bit smoky right now. Make sure the server is running! 🌫️");
      console.error('Parry error:', err);
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ── 10. WELCOME MESSAGE ──────────────────────────────── */
  function sendWelcome() {
    const hr = new Date().getHours();
    let greeting, chips;

    if (hr < 5) {
      greeting = "Late night cravings? 🌙 Smart choice. What are you in the mood for?";
      chips = ['Something comforting', 'Spicy & bold', 'Light & veggie'];
    } else if (hr < 12) {
      greeting = "Good morning! 🌅 Starting the day with pizza? Respect. What sounds good?";
      chips = ['Light & fresh', 'Something hearty', 'Surprise me'];
    } else if (hr < 17) {
      greeting = "Afternoon fuel loading! ⚡ Tell me your mood and I'll find your perfect pie.";
      chips = ['I need energy', 'Something light', 'Full comfort mode'];
    } else if (hr < 21) {
      greeting = "Evening's here — time for the good stuff! 🔥 What are you vibing with tonight?";
      chips = ['Date night vibes', 'Post-workout fuel', 'Netflix & chill mode', 'Surprise me'];
    } else {
      greeting = "The night is young and the oven is hot. 🔥 What's your pizza mood?";
      chips = ['Cozy & classic', 'Spicy & wild', 'Something fancy'];
    }

    addMessage('bot',
      `Hey! I'm <strong>Parry</strong>, your personal pizza advisor. ${greeting}`,
      chips
    );
  }

  /* ── 11. OPEN / CLOSE ─────────────────────────────────── */
  function openChat() {
    open = true;
    document.getElementById('pizza-chat-window').classList.add('open');
    const badge = document.querySelector('#pizza-chat-btn .chat-badge');
    if (badge) badge.style.display = 'none';
    if (msgs().children.length === 0) sendWelcome();
    setTimeout(() => document.getElementById('chat-input').focus(), 350);
  }

  function closeChat() {
    open = false;
    document.getElementById('pizza-chat-window').classList.remove('open');
  }

  /* ── 12. EVENT LISTENERS ──────────────────────────────── */
  document.getElementById('pizza-chat-btn').addEventListener('click', () => {
    open ? closeChat() : openChat();
  });

  document.getElementById('chat-close').addEventListener('click', closeChat);
  document.getElementById('chat-send').addEventListener('click', sendMessage);
  document.getElementById('chat-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMessage();
  });

  document.addEventListener('click', e => {
    if (open
      && !document.getElementById('pizza-chat-window').contains(e.target)
      && !document.getElementById('pizza-chat-btn').contains(e.target)) {
      closeChat();
    }
  });

})();