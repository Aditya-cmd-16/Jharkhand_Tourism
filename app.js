/* app.js
   - per-card slideshow (3s)
   - fade+blur during swap
   - IntersectionObserver to add .visible when cards enter viewport
   - discover line zoom+fade on scroll
   - chatbot open/close simple handlers
*/

document.addEventListener('DOMContentLoaded', () => {
  // ---------- DISCOVER LINE SCROLL EFFECT ----------
  const discoverLine = document.getElementById('discoverLine');
  const NAVBAR_MAX = 300;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // navbar subtle fade blur
    const nav = document.querySelector('.black-navbar');
    const opacity = Math.min(scrollY / NAVBAR_MAX, 0.85);
    nav.style.background = `rgba(0,0,0,${1 - opacity})`;
    nav.style.backdropFilter = `blur(${opacity * 8}px)`;

    // discover line: slower fade + zoom
    const max = 700; 
    const t = Math.min(scrollY / max, 1);
    const opacityD = Math.max(1 - t, 0);
    const scale = 1 + t * 0.25; 
    discoverLine.style.opacity = opacityD;
    discoverLine.style.transform = `translateX(-50%) scale(${scale})`;
  });

  // ---------- PER-CARD SLIDESHOW WITH FADE + BLUR ----------
  const cards = document.querySelectorAll('.feature-card');

  cards.forEach(card => {
    const raw = card.getAttribute('data-images');
    let images = [];
    try { images = JSON.parse(raw); } catch(e) { images=[]; }
    if (!images || images.length===0) return;

    // Setup multiple layers for fade
    card.querySelectorAll('.img-box').forEach(box=>box.remove());
    images.forEach((src,i)=>{
      const div = document.createElement('div');
      div.className='img-box'+(i===0?' active':'');
      div.style.backgroundImage=`url('${src}')`;
      div.style.transition='opacity 1s ease, filter 1s ease';
      card.insertBefore(div, card.firstChild);
    });

    const imgDivs = card.querySelectorAll('.img-box');
    let idx=0;
    const delay=3000;

    setInterval(()=>{
      imgDivs[idx].classList.remove('active');
      idx=(idx+1)%imgDivs.length;
      imgDivs[idx].classList.add('active');
    }, delay);

    // Pause on hover
    let interval=null;
    card.addEventListener('mouseenter',()=>clearInterval(interval));
    card.addEventListener('mouseleave',()=>interval=setInterval(()=>{
      imgDivs[idx].classList.remove('active');
      idx=(idx+1)%imgDivs.length;
      imgDivs[idx].classList.add('active');
    }, delay));
  });

  // ---------- INTERSECTION OBSERVER for Apple-like reveal ----------
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting) entry.target.classList.add('visible');
      else entry.target.classList.remove('visible');
    });
  }, { root:null, rootMargin:'0px', threshold:0.35 });

  document.querySelectorAll('.feature-card').forEach(c=>io.observe(c));

  // ---------- Simple Chatbot open/close and message demo ----------
  const chatbotToggle = document.querySelector('.chatbot-toggle');
  const chatbotWindow = document.querySelector('.chatbot-window');
  const chatbotMinimize = document.querySelector('.chatbot-minimize');
  const chatbotInput = document.querySelector('.chatbot-input input');
  const chatbotSend = document.querySelector('.chatbot-input button');
  const chatbotMessages = document.querySelector('.chatbot-messages');

  chatbotToggle.addEventListener('click', ()=>{
    chatbotWindow.style.display='flex';
    chatbotWindow.setAttribute('aria-hidden','false');
  });

  if(chatbotMinimize){
    chatbotMinimize.addEventListener('click',()=>{
      chatbotWindow.style.display='none';
      chatbotWindow.setAttribute('aria-hidden','true');
    });
  }

  function addBotMessage(text,type='bot'){
    const d=document.createElement('div');
    d.className=type==='user'?'user-msg':'bot-msg';
    d.textContent=text;
    d.style.marginBottom='8px';
    d.style.padding='8px 10px';
    d.style.borderRadius='8px';
    if(type==='user'){ d.style.background='#0d6efd'; d.style.color='#fff'; d.style.alignSelf='flex-end'; }
    else { d.style.background='#f0f0f0'; d.style.color='#111'; d.style.alignSelf='flex-start'; }
    chatbotMessages.appendChild(d);
    chatbotMessages.scrollTop=chatbotMessages.scrollHeight;
  }

  if(chatbotSend){
    chatbotSend.addEventListener('click',()=>{
      const txt=chatbotInput.value.trim();
      if(!txt) return;
      addBotMessage('🧑: '+txt,'user');
      chatbotInput.value='';
      setTimeout(()=>addBotMessage('🤖: Thanks — someone will reach out soon.'),700);
    });
  }
});

// ===== Ensure page reload starts at top =====
window.addEventListener('load',()=>{ setTimeout(()=>{ window.scrollTo(0,0); },0); });
// Smooth auto-scroll to cards after user scrolls halfway
const featureSection = document.querySelector('section.py-5.bg-light');
let autoScrollTriggered = false;

// Delay cards reveal until 55% of page scrolled
const cardsContainer = document.querySelector('section.py-5.bg-light');
const cards = document.querySelectorAll('.feature-card');
let cardsShown = false;

window.addEventListener('scroll', () => {
  const scrollPercent = window.scrollY / (document.body.scrollHeight - window.innerHeight);

  if (!cardsShown && scrollPercent >= 0.2) {
    cardsShown = true;

    cards.forEach((card, i) => {
      // staggered effect for love
      setTimeout(() => {
        card.classList.add('visible');
      }, i * 150); // 150ms between each card
    });
  }
});
// CTA section reveal on scroll
const ctaSection = document.getElementById('ctaSection');
if(ctaSection){
  const ctaObserver = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        entry.target.classList.remove('hidden');
      }
    });
  }, { threshold: 0.35 }); // trigger when 35% visible

  ctaObserver.observe(ctaSection);
}

