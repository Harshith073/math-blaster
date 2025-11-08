// Game State
const gameState = {
    currentScreen: 'menu',
    difficulty: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: 0,
    currentQuestion: null,
    currentAnswer: null,
    timerInterval: null,
    questionsAnswered: 0,
    correctAnswers: 0,
    settings: {
        easy: {
            timeLimit: 15,
            minNumber: 1,
            maxNumber: 20,
            points: 10,
            operations: ['+', '-']
        },
        medium: {
            timeLimit: 12,
            minNumber: 1,
            maxNumber: 50,
            points: 20,
            operations: ['+', '-', '*', '/']
        },
        hard: {
            timeLimit: 10,
            minNumber: 1,
            maxNumber: 100,
            points: 30,
            operations: ['+', '-', '*', '/']
        }
    }
};

// DOM Elements
const screens = {
    menu: document.getElementById('menu-screen'),
    game: document.getElementById('game-screen'),
    gameover: document.getElementById('gameover-screen')
};

const elements = {
    // Menu screen
    difficultyButtons: document.querySelectorAll('.difficulty-btn'),
    highScoresList: document.getElementById('high-scores-list'),

    // Game screen
    score: document.getElementById('score'),
    streak: document.getElementById('streak'),
    multiplier: document.getElementById('multiplier'),
    timer: document.getElementById('timer'),
    question: document.getElementById('question'),
    answerInput: document.getElementById('answer-input'),
    submitBtn: document.getElementById('submit-btn'),
    feedback: document.getElementById('feedback'),
    quitBtn: document.getElementById('quit-btn'),

    // Game over screen
    finalScore: document.getElementById('final-score'),
    finalStreak: document.getElementById('final-streak'),
    questionsAnswered: document.getElementById('questions-answered'),
    accuracy: document.getElementById('accuracy'),
    newHighScore: document.getElementById('new-high-score'),
    playAgainBtn: document.getElementById('play-again-btn'),
    menuBtn: document.getElementById('menu-btn'),

    // Particles
    particlesContainer: document.getElementById('particles-container')
};

// Initialize game
function init() {
    loadHighScores();
    displayHighScores();
    attachEventListeners();
}

// Event Listeners
function attachEventListeners() {
    // Difficulty selection
    elements.difficultyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const difficulty = btn.dataset.difficulty;
            startGame(difficulty);
        });
    });

    // Submit answer
    elements.submitBtn.addEventListener('click', submitAnswer);
    elements.answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            submitAnswer();
        }
    });

    // Quit game
    elements.quitBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to quit? Your progress will be lost.')) {
            endGame();
        }
    });

    // Game over buttons
    elements.playAgainBtn.addEventListener('click', () => {
        startGame(gameState.difficulty);
    });

    elements.menuBtn.addEventListener('click', () => {
        showScreen('menu');
    });
}

// Screen Management
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
    gameState.currentScreen = screenName;
}

// Start Game
function startGame(difficulty) {
    gameState.difficulty = difficulty;
    gameState.score = 0;
    gameState.streak = 0;
    gameState.bestStreak = 0;
    gameState.questionsAnswered = 0;
    gameState.correctAnswers = 0;
    gameState.timeLeft = gameState.settings[difficulty].timeLimit;

    updateDisplay();
    showScreen('game');
    generateQuestion();
    startTimer();
    elements.answerInput.focus();
}

// Question Generation
function generateQuestion() {
    const settings = gameState.settings[gameState.difficulty];
    const operation = settings.operations[Math.floor(Math.random() * settings.operations.length)];

    let num1, num2, answer, questionText;

    switch (operation) {
        case '+':
            num1 = randomInt(settings.minNumber, settings.maxNumber);
            num2 = randomInt(settings.minNumber, settings.maxNumber);
            answer = num1 + num2;
            questionText = `${num1} + ${num2}`;
            break;

        case '-':
            num1 = randomInt(settings.minNumber, settings.maxNumber);
            num2 = randomInt(settings.minNumber, num1); // Ensure positive result
            answer = num1 - num2;
            questionText = `${num1} - ${num2}`;
            break;

        case '*':
            num1 = randomInt(settings.minNumber, Math.min(settings.maxNumber / 5, 20));
            num2 = randomInt(settings.minNumber, Math.min(settings.maxNumber / 5, 20));
            answer = num1 * num2;
            questionText = `${num1} × ${num2}`;
            break;

        case '/':
            // Generate division that results in whole number
            num2 = randomInt(2, Math.min(settings.maxNumber / 5, 15));
            answer = randomInt(settings.minNumber, Math.min(settings.maxNumber / num2, 20));
            num1 = num2 * answer;
            questionText = `${num1} ÷ ${num2}`;
            break;
    }

    gameState.currentQuestion = questionText;
    gameState.currentAnswer = answer;
    elements.question.textContent = questionText;
    elements.answerInput.value = '';
    elements.feedback.textContent = '';
    elements.feedback.className = 'feedback';

    // Reset timer
    gameState.timeLeft = gameState.settings[gameState.difficulty].timeLimit;
    updateTimerDisplay();
}

// Submit Answer
function submitAnswer() {
    const userAnswer = parseInt(elements.answerInput.value);

    if (isNaN(userAnswer)) {
        return; // Don't process empty answers
    }

    gameState.questionsAnswered++;

    if (userAnswer === gameState.currentAnswer) {
        handleCorrectAnswer();
    } else {
        handleIncorrectAnswer();
    }
}

// Handle Correct Answer
function handleCorrectAnswer() {
    gameState.correctAnswers++;
    gameState.streak++;

    if (gameState.streak > gameState.bestStreak) {
        gameState.bestStreak = gameState.streak;
    }

    // Calculate points with multiplier
    const basePoints = gameState.settings[gameState.difficulty].points;
    const multiplier = getMultiplier();
    const points = basePoints * multiplier;

    gameState.score += points;

    // Visual feedback
    elements.feedback.textContent = `✓ Correct! +${points} points`;
    elements.feedback.className = 'feedback correct';

    // Play sound effect
    playSoundEffect('correct');

    // Create particles
    createParticles('success');

    // Generate new question
    setTimeout(() => {
        generateQuestion();
    }, 800);

    updateDisplay();
}

// Handle Incorrect Answer
function handleIncorrectAnswer() {
    gameState.streak = 0;

    // Visual feedback
    elements.feedback.textContent = `✗ Wrong! The answer was ${gameState.currentAnswer}`;
    elements.feedback.className = 'feedback incorrect';

    // Play sound effect
    playSoundEffect('incorrect');

    // Shake effect
    elements.answerInput.style.animation = 'none';
    setTimeout(() => {
        elements.answerInput.style.animation = '';
    }, 10);

    // Generate new question
    setTimeout(() => {
        generateQuestion();
    }, 1500);

    updateDisplay();
}

// Timer Management
function startTimer() {
    clearInterval(gameState.timerInterval);

    gameState.timerInterval = setInterval(() => {
        gameState.timeLeft--;
        updateTimerDisplay();

        // Warning when time is low
        if (gameState.timeLeft <= 3) {
            document.querySelector('.stat-box:has(#timer)').classList.add('timer-warning');
        } else {
            document.querySelector('.stat-box:has(#timer)').classList.remove('timer-warning');
        }

        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.timerInterval);
            handleTimeOut();
        }
    }, 1000);
}

function handleTimeOut() {
    gameState.questionsAnswered++;
    elements.feedback.textContent = `⏰ Time's up! The answer was ${gameState.currentAnswer}`;
    elements.feedback.className = 'feedback incorrect';
    gameState.streak = 0;

    setTimeout(() => {
        if (gameState.questionsAnswered < 20) { // Continue for 20 questions
            generateQuestion();
            startTimer();
        } else {
            endGame();
        }
    }, 1500);

    updateDisplay();
}

// Get Multiplier
function getMultiplier() {
    if (gameState.streak >= 10) {
        return 3;
    } else if (gameState.streak >= 5) {
        return 2;
    }
    return 1;
}

// Update Display
function updateDisplay() {
    elements.score.textContent = gameState.score;
    elements.streak.textContent = gameState.streak;

    const multiplier = getMultiplier();
    if (multiplier > 1) {
        elements.multiplier.textContent = `${multiplier}x`;
        elements.multiplier.style.display = 'inline-block';
    } else {
        elements.multiplier.style.display = 'none';
    }
}

function updateTimerDisplay() {
    elements.timer.textContent = gameState.timeLeft;
}

// End Game
function endGame() {
    clearInterval(gameState.timerInterval);

    // Calculate stats
    const accuracy = gameState.questionsAnswered > 0
        ? Math.round((gameState.correctAnswers / gameState.questionsAnswered) * 100)
        : 0;

    // Display final stats
    elements.finalScore.textContent = gameState.score;
    elements.finalStreak.textContent = gameState.bestStreak;
    elements.questionsAnswered.textContent = gameState.questionsAnswered;
    elements.accuracy.textContent = `${accuracy}%`;

    // Check for high score
    const isHighScore = checkHighScore(gameState.score, gameState.difficulty);
    if (isHighScore) {
        saveHighScore(gameState.score, gameState.difficulty);
        elements.newHighScore.classList.remove('hidden');
        createParticles('celebration');
    } else {
        elements.newHighScore.classList.add('hidden');
    }

    displayHighScores();
    showScreen('gameover');
}

// High Scores Management
function loadHighScores() {
    const stored = localStorage.getItem('mathBlasterHighScores');
    return stored ? JSON.parse(stored) : [];
}

function saveHighScore(score, difficulty) {
    const highScores = loadHighScores();
    const newScore = {
        score,
        difficulty,
        date: new Date().toISOString()
    };

    highScores.push(newScore);
    highScores.sort((a, b) => b.score - a.score);

    // Keep top 10
    const topScores = highScores.slice(0, 10);
    localStorage.setItem('mathBlasterHighScores', JSON.stringify(topScores));
}

function checkHighScore(score, difficulty) {
    const highScores = loadHighScores();

    if (highScores.length < 10) {
        return true;
    }

    return score > highScores[highScores.length - 1].score;
}

function displayHighScores() {
    const highScores = loadHighScores();

    if (highScores.length === 0) {
        elements.highScoresList.innerHTML = '<p style="color: #64748b; padding: 10px;">No high scores yet. Be the first!</p>';
        return;
    }

    elements.highScoresList.innerHTML = highScores
        .slice(0, 5)
        .map((score, index) => `
            <div class="score-entry">
                <span class="rank">#${index + 1}</span>
                <span class="difficulty-badge ${score.difficulty}">${score.difficulty.toUpperCase()}</span>
                <span style="font-weight: bold; color: #1e293b;">${score.score}</span>
            </div>
        `)
        .join('');
}

// Utility Functions
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Visual Effects
function createParticles(type) {
    const colors = type === 'success'
        ? ['#10b981', '#34d399', '#6ee7b7']
        : ['#f59e0b', '#fbbf24', '#fcd34d', '#ec4899', '#f472b6'];

    const particleCount = type === 'celebration' ? 50 : 20;

    for (let i = 0; i < particleCount; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];

            elements.particlesContainer.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 1000);
        }, i * 30);
    }
}

// Sound Effects (using Web Audio API)
function playSoundEffect(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        if (type === 'correct') {
            // Pleasant ascending tone
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.exponentialRampToValueAtTime(783.99, audioContext.currentTime + 0.1); // G5
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } else if (type === 'incorrect') {
            // Lower descending tone
            oscillator.frequency.setValueAtTime(329.63, audioContext.currentTime); // E4
            oscillator.frequency.exponentialRampToValueAtTime(246.94, audioContext.currentTime + 0.15); // B3
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        }
    } catch (error) {
        // Sound not supported, silently fail
        console.log('Web Audio API not supported');
    }
}

// Add shake animation to CSS (inject dynamically)
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Initialize game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
