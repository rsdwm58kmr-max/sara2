document.addEventListener('DOMContentLoaded', () => {
    const saraCard = document.getElementById('sara-card');
    const popupOverlay = document.getElementById('scratch-popup');
    const scratchLayer = document.getElementById('scratch-layer');
    const messageContainer = document.querySelector('.message-text');
    const typedMessageSpan = document.getElementById('typed-message');
    const cardWrapper = document.querySelector('.card-wrapper');
    const cardTop = document.getElementById('card-top'); // Dohvaćen element card-top

    if (!saraCard || !popupOverlay || !scratchLayer || !cardWrapper || !typedMessageSpan || !messageContainer || !cardTop) {
        console.error("Critical Error: One or more required HTML elements not found! Check your HTML IDs and Classes.");
        return; 
    }

    const fullMessage = "Срећна Слава ❤️\nПринцезо, No.1,\nBelconni";
    
    let isScratchingDone = false;
    let isInteracting = false; 
    let scratchAmount = 0; 
    const SCRATCH_THRESHOLD = 20; 

    function playBeepSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.type = 'triangle'; 
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime); 
            gainNode.gain.setValueAtTime(0.5, audioContext.currentTime); 
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.15); 
        } catch (e) {
            console.warn("Could not play sound via Web Audio API. Requires user interaction.", e);
        }
    }

    saraCard.addEventListener('click', () => {
        // cardWrapper.classList.add('card-opened'); // OVO VIŠE NE KORISTIMO ZA INICIJALNO POMERANJE
        isScratchingDone = false;
        scratchAmount = 0;
        scratchLayer.classList.remove('scratched');
        messageContainer.classList.remove('visible');
        typedMessageSpan.textContent = '';
        
        setTimeout(() => {
             popupOverlay.classList.remove('hidden');
        }, 500); 
    });

    scratchLayer.addEventListener('mousedown', () => { isInteracting = true; });
    scratchLayer.addEventListener('touchstart', (e) => { 
        e.preventDefault(); isInteracting = true; 
    }, { passive: false });
    
    document.addEventListener('mouseup', () => { isInteracting = false; });
    document.addEventListener('touchend', () => { isInteracting = false; });

    scratchLayer.addEventListener('mousemove', handleInteraction);
    scratchLayer.addEventListener('touchmove', handleInteraction, { passive: false });

    function handleInteraction(e) {
        if (!isInteracting || isScratchingDone) return;

        if (e.type.startsWith('touch')) {
            e.preventDefault();
        }

        scratchAmount++;

        if (scratchAmount > SCRATCH_THRESHOLD) { 
            isScratchingDone = true;
            scratchLayer.classList.add('scratched');
            
            setTimeout(() => {
                popupOverlay.classList.add('hidden');
                
                // KLJUČNO: Dodaje klasu za izvlačenje kartice
                cardWrapper.classList.add('card-pulled-out'); 

                startTypingAnimation(fullMessage); 
            }, 1000); 
        }
    }

    function startTypingAnimation(message) {
        messageContainer.classList.add('visible'); 
        let charIndex = 0;
        const typingSpeed = 100; 

        const typeChar = () => {
            if (charIndex < message.length) {
                let char = message.charAt(charIndex);
                
                if (char === '\n') {
                    typedMessageSpan.innerHTML += '<br>';
                } else {
                    typedMessageSpan.textContent += char;
                }
                charIndex++;
                setTimeout(typeChar, typingSpeed);
            } else {
                setTimeout(finishEffect, 500);
            }
        };
        typeChar();
    }

    function finishEffect() {
        playBeepSound();
        createFireworks(); 
    }

    function createFireworks() {
        const fireworksContainer = document.createElement('div');
        fireworksContainer.classList.add('fireworks-effect');
        document.body.appendChild(fireworksContainer);

        for (let i = 0; i < 10; i++) { 
            setTimeout(() => {
                const firework = document.createElement('div');
                firework.classList.add('firework');
                firework.style.left = `${Math.random() * 80 + 10}%`;
                firework.style.top = `${Math.random() * 80 + 10}%`;
                firework.style.background = `radial-gradient(circle, hsl(${Math.random() * 360}, 100%, 80%), transparent)`;

                fireworksContainer.appendChild(firework);
                
                firework.addEventListener('animationend', () => {
                    firework.remove();
                });
            }, i * 300);
        }
        
        // UKLONJENO: cardWrapper.classList.remove('card-opened'); jer sada imamo card-pulled-out
        setTimeout(() => {
             fireworksContainer.remove();
             // Opcionalno: ukloniti card-pulled-out klasu nakon što sve završi
             // cardWrapper.classList.remove('card-pulled-out'); 
        }, 4000); 
    }
});