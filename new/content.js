// Global flag to track bypass state
window.bypassGmailGuard = false;

// Inject Custom Styles for the Modal
const injectStyles = () => {
  if (document.getElementById('gag-styles')) return;
  
  const style = document.createElement('style');
  style.id = 'gag-styles';
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500&display=swap');

    .gag-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      z-index: 2147483647; /* Max z-index */
      display: flex;
      justify-content: center;
      align-items: center;
      opacity: 0;
      animation: gag-fade-in 0.2s ease-out forwards;
      font-family: 'Google Sans', Roboto, sans-serif;
    }

    .gag-modal {
      background: #ffffff;
      width: 400px;
      max-width: 90%;
      border-radius: 12px; /* Material 3 radius */
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24);
      transform: scale(0.95) translateY(10px);
      opacity: 0;
      animation: gag-slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .gag-header {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .gag-icon {
      width: 40px;
      height: 40px;
      background: #e8f0fe;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      color: #1a73e8;
      flex-shrink: 0;
    }
    
    .gag-icon.warning {
      background: #fce8e6;
      color: #c5221f;
    }

    .gag-title {
      font-size: 20px;
      font-weight: 500;
      color: #202124;
      margin: 0;
    }

    .gag-body {
      font-size: 14px;
      line-height: 1.5;
      color: #5f6368;
    }

    .gag-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 8px;
    }

    .gag-btn {
      border: none;
      background: none;
      padding: 10px 24px;
      border-radius: 24px; /* Material 3 pill shape */
      font-family: 'Google Sans', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
    }

    .gag-btn-secondary {
      color: #1a73e8;
      background: transparent;
    }
    .gag-btn-secondary:hover {
      background: #f1f3f4;
    }

    .gag-btn-primary {
      background: #1a73e8;
      color: white;
      box-shadow: 0 1px 2px rgba(0,0,0,0.3);
    }
    .gag-btn-primary:hover {
      background: #1765cc;
      box-shadow: 0 1px 3px rgba(0,0,0,0.4);
    }

    @keyframes gag-fade-in {
      to { opacity: 1; }
    }

    @keyframes gag-slide-up {
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
  `;
  document.head.appendChild(style);
};

// Configuration for different modal types
const MODAL_CONFIG = {
  attachment: {
    title: 'Missing attachment?',
    body: 'You mentioned "attached" in your email, but you haven\'t attached any files yet. Do you want to send it anyway?',
    iconClass: '',
    // Paperclip Icon
    iconSvg: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>'
  },
  subject: {
    title: 'Missing subject?',
    body: 'You haven\'t added a subject to your email. Do you want to send it anyway?',
    iconClass: 'warning',
    // Alert Circle Icon
    iconSvg: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'
  }
};

// Function to render the Modal
const showModal = (type, onSendAnyway) => {
  injectStyles();
  
  const config = MODAL_CONFIG[type];

  // Create Overlay
  const overlay = document.createElement('div');
  overlay.className = 'gag-overlay';

  // Create Modal Card
  const modal = document.createElement('div');
  modal.className = 'gag-modal';
  
  // HTML Content
  modal.innerHTML = `
    <div class="gag-header">
      <div class="gag-icon ${config.iconClass}">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          ${config.iconSvg}
        </svg>
      </div>
      <h2 class="gag-title">${config.title}</h2>
    </div>
    <div class="gag-body">
      ${config.body}
    </div>
    <div class="gag-actions">
      <button class="gag-btn gag-btn-secondary" id="gag-send-anyway">Send anyway</button>
      <button class="gag-btn gag-btn-primary" id="gag-keep-editing">Return to email</button>
    </div>
  `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // Focus trap assistance
  const sendBtn = modal.querySelector('#gag-send-anyway');
  const editBtn = modal.querySelector('#gag-keep-editing');
  editBtn.focus();

  // Handlers
  const cleanup = () => {
    // Add fade out effect
    overlay.style.transition = 'opacity 0.2s';
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 200);
  };

  sendBtn.addEventListener('click', () => {
    cleanup();
    onSendAnyway();
  });

  editBtn.addEventListener('click', () => {
    cleanup();
  });

  // Close on background click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) cleanup();
  });
};


// The Trigger (Global Capture)
window.addEventListener('click', function (event) {
  // Bypass Logic
  if (window.bypassGmailGuard) {
    window.bypassGmailGuard = false;
    return;
  }

  // Check if target is the Send Button
  const target = event.target.closest('[role="button"]');

  // Conditions: target exists AND target.innerText is "Send" AND aria-haspopup is NOT "true"
  if (
    target &&
    target.innerText === "Send" &&
    target.getAttribute('aria-haspopup') !== "true"
  ) {
    // Determine context (Compose Window)
    const composeWindow = target.closest('[role="dialog"]') || document;

    // --- CHECK 1: Subject Line ---
    const subjectBox = composeWindow.querySelector('input[name="subjectbox"]');
    // If subject box exists and value is empty string
    if (subjectBox && subjectBox.value.trim() === "") {
       event.stopImmediatePropagation();
       event.preventDefault();

       showModal('subject', () => {
         window.bypassGmailGuard = true;
         target.click();
       });
       return;
    }

    // --- CHECK 2: Attachments ---
    // Step A: Get Body Text
    const bodyNode = composeWindow.querySelector('div[aria-label="Message Body"]') || 
                     composeWindow.querySelector('div[g_editable="true"]');
    
    const text = bodyNode ? bodyNode.innerText.toLowerCase() : "";

    // Step B: Check Keywords
    const keywords = ["attached", "attachment", "attaching", "here is the file", "attached file", "see attached", "pdf"];
    // Improved regex check to avoid matching inside words
    const hasKeywords = keywords.some(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      return regex.test(text);
    });

    // Step C: Count Attachments
    const fileCount = composeWindow.querySelectorAll(
      'div[aria-label*="Attachment"], div[role="link"][data-tooltip*="Attachment"]'
    ).length;

    // The Decision Engine
    if (hasKeywords && fileCount === 0) {
      // Action: Stop Gmail from sending
      event.stopImmediatePropagation();
      event.preventDefault();

      // Show Custom UI
      showModal('attachment', () => {
        window.bypassGmailGuard = true;
        target.click();
      });
    }
  }
}, { capture: true });