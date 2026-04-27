// Data: Level system mapping
const levelTasks = {
    beginner: [
        "10 Push-ups", "20 Squats", "30 sec Plank", 
        "15 Jumping Jacks", "10 Lunges", "20 sec Wall Sit"
    ],
    pro: [
        "30 Push-ups", "50 Squats", "1 min Plank", 
        "40 Jumping Jacks", "20 Lunges", "45 sec Wall Sit"
    ],
    master: [
        "60 Push-ups", "100 Squats", "2 min Plank", 
        "80 Jumping Jacks", "40 Lunges", "Diamond Push-ups"
    ]
};

// State Variables
let userName = "";
let currentLevel = "beginner";
let currentRotation = 0;
let isSpinning = false;

// DOM Elements
const modal = document.getElementById('name-modal');
const nameInput = document.getElementById('name-input');
const saveNameBtn = document.getElementById('save-name-btn');
const welcomeMsg = document.getElementById('welcome-msg');
const levelBtns = document.querySelectorAll('.level-btn');
const wheel = document.getElementById('wheel');
const spinBtn = document.getElementById('spin-btn');
const resultBox = document.getElementById('result-box');
const resultText = document.getElementById('result-text');

// Initialize the App
function init() {
    checkUser();
    renderWheel(currentLevel);
}

// Check if user exists in localStorage
function checkUser() {
    const savedName = localStorage.getItem('fitnessAppUser');
    if (savedName) {
        userName = savedName;
        modal.classList.add('hidden');
        updateWelcomeMsg();
    } else {
        modal.classList.remove('hidden');
    }
}

// Save Name Handler
saveNameBtn.addEventListener('click', () => {
    const inputVal = nameInput.value.trim();
    if (inputVal !== "") {
        userName = inputVal;
        localStorage.setItem('fitnessAppUser', userName);
        modal.style.opacity = '0';
        setTimeout(() => modal.classList.add('hidden'), 300);
        updateWelcomeMsg();
    } else {
        nameInput.style.border = "2px solid red";
        setTimeout(() => nameInput.style.border = "1px solid var(--neon-blue)", 1000);
    }
});

function updateWelcomeMsg() {
    welcomeMsg.textContent = `Welcome, ${userName} 😈`;
}

// Level Selection Handler
levelBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        if (isSpinning) return; // Prevent changing level while spinning
        
        // Update active class
        levelBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        // Update state and render wheel
        currentLevel = e.target.getAttribute('data-level');
        
        // Reset rotation visually without animation
        wheel.style.transition = 'none';
        currentRotation = 0;
        wheel.style.transform = `rotate(0deg)`;
        
        // Hide previous result
        resultBox.classList.add('hidden');

        // Force reflow to allow transition to be re-applied nicely later
        void wheel.offsetWidth; 
        
        renderWheel(currentLevel);
    });
});

// Render Wheel Sections
function renderWheel(level) {
    wheel.innerHTML = '';
    const tasks = levelTasks[level];

    tasks.forEach((task, index) => {
        const section = document.createElement('div');
        section.classList.add('wheel-section');
        
        // We rotate each text div around the center of the wheel
        // 360 / 6 = 60 degrees per section
        section.style.transform = `rotate(${index * 60}deg)`;
        section.innerHTML = `<span>${task}</span>`;
        
        wheel.appendChild(section);
    });
}

// Spin Wheel Logic
spinBtn.addEventListener('click', () => {
    if (isSpinning) return;
    
    isSpinning = true;
    spinBtn.disabled = true;
    resultBox.classList.add('hidden');
    
    // Add vibration animation to button
    spinBtn.classList.add('vibrate-anim');
    setTimeout(() => spinBtn.classList.remove('vibrate-anim'), 400);

    // Calculate random spin (minimum 5 full spins + random degrees)
    const extraSpins = 5 * 360; // 1800 degrees
    const randomAngle = Math.floor(Math.random() * 360);
    currentRotation += extraSpins + randomAngle;

    // Apply CSS rotation
    wheel.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.1, 1.1)';
    wheel.style.transform = `rotate(${currentRotation}deg)`;

    // Calculate winning section
    // Pointer is at the top (0 degrees). Since wheel spins clockwise, 
    // the slice that lands at the top is the one offset negatively by the rotation angle.
    setTimeout(() => {
        isSpinning = false;
        spinBtn.disabled = false;

        const remainder = currentRotation % 360;
        // Normalize landing angle
        const landingAngle = (360 - remainder) % 360; 
        
        // Each slice spans 60 degrees. Slice 0 is centered at 0 deg.
        // Math.round logic easily identifies the closest slice center (0, 60, 120, etc.)
        const winningIndex = Math.round(landingAngle / 60) % 6;
        
        const winningTask = levelTasks[currentLevel][winningIndex];

        // Display result
        resultText.innerHTML = `🔥 ${userName},<br>Your Challenge: <span style="color:var(--neon-green);">${winningTask}</span>`;
        resultBox.classList.remove('hidden');

    }, 4000); // matches the 4s transition duration
});

// Run Init
init();
