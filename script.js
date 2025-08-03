document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const sendSound = document.getElementById('send-sound');
    const typingSound = document.getElementById('typing-sound');

    const API_KEY = 'AIzaSyCVXwdagB5NUPDsdjgdSFBMXQ9tkTOlix4'; //  <-- کلید API خود را اینجا قرار دهید
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    function sendMessage() {
        const userText = userInput.value.trim();
        if (userText === '') return;

        appendMessage(userText, 'user-message');
        sendSound.play();
        userInput.value = '';
        showTypingIndicator();

        fetchBotResponse(userText);
    }

    function appendMessage(text, className) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', className);
        messageElement.textContent = text;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function showTypingIndicator() {
        const typingIndicator = document.createElement('div');
        typingIndicator.classList.add('message', 'bot-message', 'typing-indicator');
        typingIndicator.textContent = 'آرکا در حال نوشتن است...';
        chatBox.appendChild(typingIndicator);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function removeTypingIndicator() {
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    async function fetchBotResponse(userText) {
        const requestBody = {
            contents: [{
                parts: [{
                    text: `شما آرکا هستید، یک هنرمند و شاعر. لطفا به پیام زیر با لحنی شاعرانه و هنری پاسخ دهید: "${userText}"`
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 1,
                topP: 1,
                maxOutputTokens: 2048,
            },
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const botText = data.candidates[0].content.parts[0].text;
            
            removeTypingIndicator();
            typeMessage(botText, 'bot-message');

        } catch (error) {
            console.error('Error fetching bot response:', error);
            removeTypingIndicator();
            appendMessage('ببخشید، در حال حاضر نمی‌توانم پاسخ دهم. مشکلی در ارتباط با سرور پیش آمده است.', 'bot-message');
        }
    }

    function typeMessage(text, className) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', className);
        chatBox.appendChild(messageElement);
        typingSound.play();

        let i = 0;
        function type() {
            if (i < text.length) {
                messageElement.textContent += text.charAt(i);
                i++;
                chatBox.scrollTop = chatBox.scrollHeight;
                setTimeout(type, 20);
            } else {
                typingSound.pause();
                typingSound.currentTime = 0;
            }
        }
        type();
    }
});
