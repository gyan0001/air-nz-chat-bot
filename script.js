 // Configuration
const CONFIG = {
    MAX_MESSAGE_LENGTH: 1000,
    TYPING_INDICATOR_DELAY: 1000,
    AUTO_SCROLL_DELAY: 100
};

// DOM Elements
const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const chatWindow = document.getElementById('chatWindow');
const chatbotIcon = document.getElementById('chatbotIcon');
const closeChat = document.getElementById('closeChat');

// Initialize welcome message timestamp
document.getElementById('welcomeTime').textContent = getCurrentTime();

// Toggle chat window
chatbotIcon.addEventListener('click', () => {
    chatWindow.classList.add('active');
    userInput.focus();
});

closeChat.addEventListener('click', () => {
    chatWindow.classList.remove('active');
});

// Send message to server - ALL messages go through API
async function sendMessageToBot(message) {
    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        
        const data = await response.json();
        return data.reply;
    } catch (error) {
        console.error('Error sending message:', error);
        return "Sorry, I'm having trouble connecting right now. Please visit our website or call us for assistance.";
    }
}

// Add message to chat
function addMessage(text, sender, showTime = true) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = text;
    messageDiv.appendChild(messageContent);
    
    if (showTime) {
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = getCurrentTime();
        messageDiv.appendChild(timeDiv);
    }
    
    chatBox.appendChild(messageDiv);
    scrollToBottom();
    
    return messageDiv;
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot typing';
    typingDiv.id = 'typingIndicator';
    
    const typingContent = document.createElement('div');
    typingContent.className = 'typing-indicator';
    typingContent.innerHTML = 'Typing <span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
    
    typingDiv.appendChild(typingContent);
    chatBox.appendChild(typingDiv);
    scrollToBottom();
    
    return typingDiv;
}

// Hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Get current time for message timestamp
function getCurrentTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Scroll to bottom of chat
function scrollToBottom() {
    setTimeout(() => {
        chatBox.scrollTop = chatBox.scrollHeight;
    }, CONFIG.AUTO_SCROLL_DELAY);
}

// Validate message
function validateMessage(message) {
    if (!message.trim()) {
        return { isValid: false, error: "Message cannot be empty" };
    }
    if (message.length > CONFIG.MAX_MESSAGE_LENGTH) {
        return { isValid: false, error: `Message too long (max ${CONFIG.MAX_MESSAGE_LENGTH} characters)` };
    }
    return { isValid: true };
}

// Handle send message
async function handleSendMessage() {
    const message = userInput.value.trim();
    const validation = validateMessage(message);
    
    if (!validation.isValid) {
        if (validation.error === "Message cannot be empty") {
            return;
        }
        addMessage(validation.error, 'bot');
        return;
    }

    // Disable input while processing
    userInput.disabled = true;
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';

    // Add user message
    addMessage(message, 'user');

    // Clear input
    userInput.value = '';

    // Show typing indicator after a short delay
    const typingIndicator = showTypingIndicator();

    try {
        // Get bot reply - ALL messages go through API
        const reply = await sendMessageToBot(message);
        
        // Remove typing indicator and add bot message
        hideTypingIndicator();
        addMessage(reply, 'bot');
        
    } catch (error) {
        hideTypingIndicator();
        addMessage("Sorry, something went wrong. Please try again.", 'bot');
        console.error('Error:', error);
    } finally {
        // Re-enable input
        userInput.disabled = false;
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send';
        userInput.focus();
    }
}

// Event Listeners
sendBtn.addEventListener('click', handleSendMessage);

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleSendMessage();
    }
});

userInput.addEventListener('input', () => {
    sendBtn.disabled = !userInput.value.trim();
});

// Auto-focus input when chat opens
chatbotIcon.addEventListener('click', () => {
    setTimeout(() => userInput.focus(), 300);
});

// Close chat when clicking outside (optional)
document.addEventListener('click', (e) => {
    if (!chatWindow.contains(e.target) && !chatbotIcon.contains(e.target) && chatWindow.classList.contains('active')) {
        chatWindow.classList.remove('active');
    }
});

// Initialize button state
window.addEventListener('load', () => {
    sendBtn.disabled = !userInput.value.trim();
});