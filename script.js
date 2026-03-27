// Handle current year in footer automatically.
const yearElement = document.getElementById("year");
yearElement.textContent = new Date().getFullYear();

// Mobile menu toggle.
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close mobile menu after selecting a nav link for better UX.
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Scroll reveal animation for sections/cards.
const revealElements = document.querySelectorAll(".reveal, .card");
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
  }
);

revealElements.forEach((element) => revealObserver.observe(element));

// Skills progress animation when the skills section enters viewport.
const skillCards = document.querySelectorAll(".skill-card");
const skillsObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const level = entry.target.dataset.level;
      const bar = entry.target.querySelector(".skill-bar");
      bar.style.width = `${level}%`;

      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.45,
  }
);

skillCards.forEach((card) => skillsObserver.observe(card));

// Scroll progress indicator
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;

  // Active section highlight
  document.querySelectorAll('.nav-links a').forEach((link) => link.classList.remove('active'));
  const sections = document.querySelectorAll('main section[id]');
  let currentId = 'top';
  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.32 && rect.bottom >= window.innerHeight * 0.32) {
      currentId = section.id;
    }
  });
  const activeLink = document.querySelector(`.nav-links a[href="#${currentId}"]`);
  if (activeLink) activeLink.classList.add('active');
});

// Smooth scrolling for anchored nav
document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Login modal functionality
const loginOpenBtn = document.getElementById('loginOpenBtn');
const loginModal = document.getElementById('loginModal');
const loginCloseBtn = document.getElementById('loginCloseBtn');
const loginForm = document.getElementById('loginForm');
const loginFeedback = document.getElementById('loginFeedback');

const hardcodedUser = 'user123';
const hardcodedPass = 'pass123';

const closeLoginModal = () => {
  loginModal.classList.remove('active');
  loginModal.setAttribute('aria-hidden', 'true');
  loginFeedback.textContent = '';
  loginForm.reset();
};

loginOpenBtn.addEventListener('click', () => {
  loginModal.classList.add('active');
  loginModal.setAttribute('aria-hidden', 'false');
  document.getElementById('loginUser').focus();
});

loginCloseBtn.addEventListener('click', closeLoginModal);
loginModal.addEventListener('click', (event) => {
  if (event.target === loginModal) closeLoginModal();
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  if (username === hardcodedUser && password === hardcodedPass) {
    loginFeedback.textContent = 'Login successful!';
    loginFeedback.classList.remove('error');
    loginFeedback.classList.add('success');
    setTimeout(closeLoginModal, 1000);
  } else {
    loginFeedback.textContent = 'Invalid credentials. Try user123 / pass123';
    loginFeedback.classList.remove('success');
    loginFeedback.classList.add('error');
  }
});

// Chatbot widget (dummy responses)
const chatToggle = document.getElementById('chatToggle');
const chatBox = document.getElementById('chatBox');
const chatClose = document.getElementById('chatClose');
const chatForm = document.getElementById('chatForm');
const chatMessages = document.getElementById('chatMessages');

const toggleChat = () => {
  const isOpen = chatBox.classList.contains('active');

  if (isOpen) {
    chatBox.classList.remove('active');
    chatBox.setAttribute('aria-hidden', 'true');
    chatToggle.setAttribute('aria-expanded', 'false');
  } else {
    chatBox.classList.add('active');
    chatBox.setAttribute('aria-hidden', 'false');
    chatToggle.setAttribute('aria-expanded', 'true');

    if (chatMessages.children.length === 0) {
      addChatBubble('Hi! I\'m Umme\'s assistant. Ask me anything about her!');
    }
  }
};

chatToggle.addEventListener('click', toggleChat);
chatClose.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleChat();
});

const addChatBubble = (text, isUser = false) => {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${isUser ? 'user' : 'bot'}`;
  bubble.textContent = text;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const messageInput = document.getElementById('chatInput');
  const userMessage = messageInput.value.trim();
  if (!userMessage) return;

  addChatBubble(userMessage, true);
  messageInput.value = '';

  // Add a temporary typing bubble
  const typingBubble = document.createElement('div');
  typingBubble.className = 'chat-bubble bot';
  typingBubble.textContent = 'Typing...';
  chatMessages.appendChild(typingBubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const res = await fetch('http://localhost:5000/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage })
    });
    const data = await res.json();
    chatMessages.removeChild(typingBubble);

    if (res.ok) {
      addChatBubble(data.reply);
    } else {
      addChatBubble(data.error || 'Oops! Something went wrong.');
    }
  } catch (error) {
    chatMessages.removeChild(typingBubble);
    addChatBubble('Unable to connect to the server.');
  }
});

// Contact form frontend handling
const contactForm = document.getElementById('contactForm');
const contactFeedback = document.getElementById('contactFeedback');

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const message = document.getElementById('contactMessage').value.trim();

  if (!name || !email || !message) {
    contactFeedback.textContent = 'Please complete all fields.';
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, email, message })
    });

    const data = await res.json();

    contactFeedback.textContent = data.message;
    contactForm.reset();

  } catch (err) {
    contactFeedback.textContent = "Error sending message";
  }
});

// Animated custom cursor behavior
const cursorOuter = document.getElementById('cursorOuter');
const cursorInner = document.getElementById('cursorInner');

window.addEventListener('mousemove', (event) => {
  const x = event.clientX;
  const y = event.clientY;
  cursorOuter.style.left = `${x}px`;
  cursorOuter.style.top = `${y}px`;
  cursorInner.style.left = `${x}px`;
  cursorInner.style.top = `${y}px`;
});

const interactiveElems = document.querySelectorAll('a, button, .project-card');
interactiveElems.forEach((elem) => {
  elem.addEventListener('mouseenter', () => {
    cursorOuter.style.transform = 'translate(-50%, -50%) scale(1.8)';
    cursorInner.style.transform = 'translate(-50%, -50%) scale(1.2)';
  });
  elem.addEventListener('mouseleave', () => {
    cursorOuter.style.transform = 'translate(-50%, -50%) scale(1)';
    cursorInner.style.transform = 'translate(-50%, -50%) scale(1)';
  });
});