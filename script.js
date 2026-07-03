// ==========================================
// 📝 EDIT YOUR SPELLING LIST DATA HERE
// ==========================================
const SPELLING_DATA = [
    {
        title: "Week 2: Spelling",
        deadline: "2026-07-08", // Format: YYYY-MM-DD
        words: ["staring", "grinned", "heavy", "snatched", "deep breath", "beautiful", "cousin", "different", "because", "tears welled up in her eyes"]
    },
    {
        title: "Week 3: Listening Comprehension Practice 6",
        deadline: "2026-07-15", 
        words: ["Nothing to Practice"]
    },
    {
        title: "Week 4: Dictation",
        deadline: "2026-07-22", 
        words: ["Tom does not like to wait,", "but he had to sit still until his name was called.", "There were many people in the room.", "\"I hope they call me soon,\" he said.", "\"I want to get it right this time and do my best again!\""]
    },
    {
        title: "Week 5: Spelling",
        deadline: "2026-07-29", 
        words: ["perform", "nutrients", "trouble", "raise", "properly", "courteous", "incredible", "seized with fear", "young", "sufficient"]
    },
    {
        title: "Week 6: Dictation",
        deadline: "2026-08-05", 
        words: ["My best friend and I were very busy preparing for the the school concert.", "We had to wear special clothes and remember our lines.", "We practiced every day and had lots of fun.", "Sometimes, we would laugh so much that we forgot the words!"]
    },
    {
        title: "Week 7: Oral Practice",
        deadline: "2026-08-12", 
        words: ["Nothing to Practice"]
    },
    {
        title: "Week 8: Weighted Assessment",
        deadline: "2026-08-19", 
        words: ["Nothing to Practice"]
    },
];
// ==========================================


// APP INTERNAL LOGIC ENGINE
let currentList = null;
let currentWordIndex = 0;
let isWordRevealed = false;
let countdownInterval = null;

function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach(view => view.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    
    if (viewId === 'dashboardView') {
        loadDashboard();
    } else {
        clearInterval(countdownInterval);
    }
}

function getCountdownString(deadlineStr) {
    const total = Date.parse(deadlineStr + 'T23:59:59') - Date.parse(new Date());
    if (total <= 0) return "Due today!";
    
    const days = Math.floor(total / (1000 * 60 * 60 * 24));
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((total / 1000 / 60) % 60);

    if (days > 0) return `${days}d ${hours}h remaining`;
    return `${hours}h ${minutes}m remaining`;
}

function loadDashboard() {
    clearInterval(countdownInterval);
    const container = document.getElementById('upcomingListContainer');
    
    // Sort and grab only upcoming items whose deadlines haven't expired
    const upcoming = SPELLING_DATA
        .filter(item => Date.parse(item.deadline + 'T23:59:59') >= Date.now())
        .sort((a, b) => Date.parse(a.deadline) - Date.parse(b.deadline));

    if (upcoming.length === 0) {
        container.innerHTML = `<div class="no-list-msg">🎉 All caught up! No upcoming spelling lists found in code.</div>`;
        return;
    }

    currentList = upcoming[0]; // Active target list

    container.innerHTML = `
        <div class="list-card">
            <div class="list-title">${currentList.title}</div>
            <div class="deadline-info">📅 Test Date: ${currentList.deadline}</div>
            <div id="liveCountdown" class="countdown">Calculating...</div>
            <div style="color: #64748b; font-size: 15px; margin-bottom: 25px;">
                Contains <strong>${currentList.words.length}</strong> spelling words.
            </div>
            <button class="btn btn-primary" onclick="startPractice()">🚀 Start Spelling Test</button>
        </div>
    `;

    const updateTimer = () => {
        const el = document.getElementById('liveCountdown');
        if (el) el.innerText = getCountdownString(currentList.deadline);
    };
    updateTimer();
    countdownInterval = setInterval(updateTimer, 60000);
}

function startPractice() {
    if (!currentList || !currentList.words.length) return;
    currentWordIndex = 0;
    switchView('practiceView');
    document.getElementById('practiceTitle').innerText = currentList.title;
    setupWord();
}

function setupWord() {
    isWordRevealed = false;
    document.getElementById('wordDisplay').innerText = "❓";
    
    const total = currentList.words.length;
    const currentNum = currentWordIndex + 1;
    const percent = (currentWordIndex / total) * 100;
    
    document.getElementById('progressFill').style.width = `${percent}%`;
    document.getElementById('progressText').innerText = `Word ${currentNum} of ${total}`;
    
    // Hide the Previous button if we are on the very first word
    const prevBtn = document.getElementById('prevBtn');
    if (currentWordIndex === 0) {
        prevBtn.style.visibility = "hidden";
    } else {
        prevBtn.style.visibility = "visible";
    }
    
    const nextBtn = document.getElementById('nextBtn');
    if (currentNum === total) {
        nextBtn.innerText = "✨ Finish";
        nextBtn.style.backgroundColor = "#2ecc71"; // Success green color
    } else {
        nextBtn.innerText = "➡️ Next Word";
        nextBtn.style.backgroundColor = "#4a6fa5"; // Standard Blue
    }

    // Instantly announce target word out loud
    playAudio();
}

function prevWord() {
    if (currentWordIndex > 0) {
        currentWordIndex--;
        setupWord();
    }
}

function playAudio() {
    const currentWord = currentList.words[currentWordIndex];
    if (!currentWord) return;

    window.speechSynthesis.cancel(); 
    
    const utterance = new SpeechSynthesisUtterance(currentWord);
    utterance.rate = 0.75; // Slower delivery optimized for kids learning phonics
    utterance.lang = 'en-US'; 
    
    window.speechSynthesis.speak(utterance);
}

function revealWord() {
    const currentWord = currentList.words[currentWordIndex];
    isWordRevealed = !isWordRevealed;
    document.getElementById('wordDisplay').innerText = isWordRevealed ? currentWord : "❓";
}

function nextWord() {
    currentWordIndex++;
    if (currentWordIndex < currentList.words.length) {
        setupWord();
    } else {
        alert("Great job! You finished your spelling test list! 🎉");
        switchView('dashboardView');
    }
}

function quitPractice() {
    if (confirm("Are you sure you want to stop? Your current progress will be lost.")) {
        switchView('dashboardView');
    }
}

// Kick off dashboard on structural load execution
loadDashboard();