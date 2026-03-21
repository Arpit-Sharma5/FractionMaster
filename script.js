var score = 0;
var currentQuestion = 0;
var totalQuestions = 10;
var level = "easy";
var timerInterval = null;
var timeLeft = 30;
var currentProblem = null;

var welcomeScreen = document.getElementById("welcome-screen");
var gameScreen = document.getElementById("game-screen");
var resultsScreen = document.getElementById("results-screen");

var startBtn = document.getElementById("start-btn");
var submitBtn = document.getElementById("submit-btn");
var nextBtn = document.getElementById("next-btn");
var playAgainBtn = document.getElementById("play-again-btn");
var diffButtons = document.querySelectorAll(".diff-btn");

var num1El = document.getElementById("num1");
var den1El = document.getElementById("den1");
var num2El = document.getElementById("num2");
var den2El = document.getElementById("den2");
var answerPlaceholder = document.getElementById("answer-placeholder");

var answerNumInput = document.getElementById("answer-num");
var answerDenInput = document.getElementById("answer-den");

var feedbackEl = document.getElementById("feedback");
var feedbackIcon = document.getElementById("feedback-icon");
var feedbackText = document.getElementById("feedback-text");
var correctAnswerText = document.getElementById("correct-answer-text");

var scoreDisplay = document.getElementById("score-display");
var timerDisplay = document.getElementById("timer-display");
var questionDisplay = document.getElementById("question-display");
var progressBar = document.getElementById("progress-bar");
var levelBadge = document.getElementById("level-badge");

var answerSection = document.getElementById("answer-section");

var visualCard = document.getElementById("visual-card");
var visualArea = document.getElementById("visual-area");
var visualCaption = document.getElementById("visual-caption");
var explanationCard = document.getElementById("explanation-card");
var stepsList = document.getElementById("steps-list");

var resultsIcon = document.getElementById("results-icon");
var resultsTitle = document.getElementById("results-title");
var resultsScore = document.getElementById("results-score");
var resultCorrect = document.getElementById("result-correct");
var resultWrong = document.getElementById("result-wrong");
var resultPercentage = document.getElementById("result-percentage");
var resultsMessage = document.getElementById("results-message");


diffButtons.forEach(function(btn) {
    btn.addEventListener("click", function() {
        diffButtons.forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        level = btn.getAttribute("data-level");
    });
});

startBtn.addEventListener("click", startGame);
submitBtn.addEventListener("click", submitAnswer);
nextBtn.addEventListener("click", loadNextQuestion);
playAgainBtn.addEventListener("click", function() { showScreen(welcomeScreen); });

answerNumInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") answerDenInput.focus();
});

answerDenInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") submitAnswer();
});


function showScreen(screen) {
    welcomeScreen.classList.remove("active");
    gameScreen.classList.remove("active");
    resultsScreen.classList.remove("active");
    screen.classList.add("active");
}


function startGame() {
    score = 0;
    currentQuestion = 0;
    scoreDisplay.textContent = "0";
    levelBadge.textContent = level.charAt(0).toUpperCase() + level.slice(1);
    showScreen(gameScreen);
    loadNextQuestion();
}


function loadNextQuestion() {
    if (currentQuestion >= totalQuestions) {
        showResults();
        return;
    }

    currentQuestion++;
    questionDisplay.textContent = currentQuestion + "/" + totalQuestions;
    progressBar.style.width = ((currentQuestion - 1) / totalQuestions) * 100 + "%";

    answerNumInput.value = "";
    answerDenInput.value = "";
    feedbackEl.style.display = "none";
    visualCard.style.display = "none";
    explanationCard.style.display = "none";
    nextBtn.style.display = "none";
    answerSection.style.display = "block";
    answerPlaceholder.style.display = "inline";

    document.querySelector(".game-card").classList.remove("shake", "correct-glow");

    resetTimer();
    fetchNewProblem();
}


function fetchNewProblem() {
    fetch(CONFIG.API_BASE + "/generate.php?level=" + level)
        .then(function(response) { return response.json(); })
        .then(function(data) {
            currentProblem = data;
            num1El.textContent = data.a;
            den1El.textContent = data.b;
            num2El.textContent = data.c;
            den2El.textContent = data.d;
            answerNumInput.focus();
        })
        .catch(function() {
            currentProblem = generateLocalProblem();
            num1El.textContent = currentProblem.a;
            den1El.textContent = currentProblem.b;
            num2El.textContent = currentProblem.c;
            den2El.textContent = currentProblem.d;
            answerNumInput.focus();
        });
}


function generateLocalProblem() {
    var maxNum = level === "easy" ? 5 : level === "medium" ? 10 : 12;

    var a = randomInt(1, maxNum);
    var b = randomInt(1, maxNum);
    var c = randomInt(1, maxNum);
    var d = randomInt(1, maxNum);

    if (level === "hard") {
        a = randomInt(1, maxNum * 2);
        c = randomInt(1, maxNum * 2);
    }

    return { a: a, b: b, c: c, d: d };
}


function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}


function submitAnswer() {
    var userNum = answerNumInput.value.trim();
    var userDen = answerDenInput.value.trim();

    if (userNum === "" || userDen === "") { shakeCard(); return; }
    if (parseInt(userDen) === 0) { shakeCard(); return; }

    clearInterval(timerInterval);

    var requestData = {
        a: currentProblem.a,
        b: currentProblem.b,
        c: currentProblem.c,
        d: currentProblem.d,
        userNumerator: parseInt(userNum),
        userDenominator: parseInt(userDen)
    };

    fetch(CONFIG.API_BASE + "/check.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData)
    })
    .then(function(response) { return response.json(); })
    .then(function(result) { showFeedback(result); })
    .catch(function() {
        var result = checkLocalAnswer(requestData);
        showFeedback(result);
    });
}


function checkLocalAnswer(data) {
    var resultNum = data.a * data.d;
    var resultDen = data.b * data.c;

    var gcdVal = gcd(Math.abs(resultNum), Math.abs(resultDen));
    var simpNum = resultNum / gcdVal;
    var simpDen = resultDen / gcdVal;

    var userGcd = gcd(Math.abs(data.userNumerator), Math.abs(data.userDenominator));
    var uSimpNum = data.userNumerator / userGcd;
    var uSimpDen = data.userDenominator / userGcd;

    var isCorrect = (uSimpNum === simpNum && uSimpDen === simpDen);

    var steps = [
        { title: "Keep the first fraction", detail: data.a + "/" + data.b + " stays the same" },
        { title: "Change ÷ to ×", detail: "Division becomes multiplication" },
        { title: "Flip the second fraction", detail: data.c + "/" + data.d + " becomes " + data.d + "/" + data.c },
        { title: "Multiply across", detail: data.a + " × " + data.d + " = " + resultNum + " and " + data.b + " × " + data.c + " = " + resultDen },
        { title: "Simplify the result", detail: resultNum + "/" + resultDen + " = " + simpNum + "/" + simpDen }
    ];

    return { correct: isCorrect, correctNumerator: simpNum, correctDenominator: simpDen, steps: steps };
}


function gcd(a, b) {
    if (a === 0) return b;
    if (b === 0) return a;
    while (b !== 0) {
        var temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}


function showFeedback(result) {
    answerSection.style.display = "none";
    answerPlaceholder.style.display = "none";
    feedbackEl.style.display = "block";

    if (result.correct) {
        score++;
        scoreDisplay.textContent = score;
        feedbackEl.className = "feedback correct";
        feedbackIcon.textContent = "🎉";
        feedbackText.textContent = "Correct! Great job!";
        correctAnswerText.textContent = "";
        document.querySelector(".game-card").classList.add("correct-glow");
    } else {
        feedbackEl.className = "feedback wrong";
        feedbackIcon.textContent = "😞";
        feedbackText.textContent = "Not quite!";
        correctAnswerText.textContent = "The correct answer is " + result.correctNumerator + "/" + result.correctDenominator;
        shakeCard();
    }

    showVisual(result);
    showExplanation(result.steps);
    nextBtn.style.display = "block";
}


function showVisual(result) {
    visualCard.style.display = "block";
    visualArea.innerHTML = "";

    var a = currentProblem.a, b = currentProblem.b;
    var c = currentProblem.c, d = currentProblem.d;

    var firstVal = a / b;
    var secondVal = c / d;
    var maxVal = Math.max(firstVal, secondVal, 1);

    var bar1Group = document.createElement("div");
    bar1Group.className = "bar-group";
    var bar1Label = document.createElement("div");
    bar1Label.className = "bar-label";
    bar1Label.textContent = "First fraction: " + a + "/" + b + " = " + firstVal.toFixed(2);
    var bar1Container = document.createElement("div");
    bar1Container.className = "bar-container";
    var bar1Fill = document.createElement("div");
    bar1Fill.className = "bar-fill bar-first";
    bar1Fill.style.width = "0%";
    bar1Group.appendChild(bar1Label);
    bar1Group.appendChild(bar1Container);
    bar1Container.appendChild(bar1Fill);
    visualArea.appendChild(bar1Group);

    var bar2Group = document.createElement("div");
    bar2Group.className = "bar-group";
    var bar2Label = document.createElement("div");
    bar2Label.className = "bar-label";
    bar2Label.textContent = "Second fraction: " + c + "/" + d + " = " + secondVal.toFixed(2);
    var bar2Container = document.createElement("div");
    bar2Container.className = "bar-container";
    var bar2Fill = document.createElement("div");
    bar2Fill.className = "bar-fill bar-second";
    bar2Fill.style.width = "0%";
    bar2Group.appendChild(bar2Label);
    bar2Group.appendChild(bar2Container);
    bar2Container.appendChild(bar2Fill);
    visualArea.appendChild(bar2Group);

    var fitCount = firstVal / secondVal;

    var bar3Group = document.createElement("div");
    bar3Group.className = "bar-group";
    var bar3Label = document.createElement("div");
    bar3Label.className = "bar-label";
    bar3Label.textContent = "How many times " + c + "/" + d + " fits into " + a + "/" + b + ":";
    var fitContainer = document.createElement("div");
    fitContainer.className = "bar-container";
    fitContainer.style.position = "relative";

    var fitMarkers = document.createElement("div");
    fitMarkers.className = "fit-markers";
    fitMarkers.style.width = ((firstVal / maxVal) * 100) + "%";

    var wholeParts = Math.floor(fitCount);
    var fractionalPart = fitCount - wholeParts;

    for (var i = 0; i < wholeParts && i < 20; i++) {
        var marker = document.createElement("div");
        marker.className = "fit-marker";
        marker.style.left = ((i / fitCount) * 100) + "%";
        marker.style.width = ((1 / fitCount) * 100) + "%";
        marker.style.background = "linear-gradient(135deg, #06b6d4, #67e8f9)";
        marker.style.opacity = "0";
        marker.textContent = (i + 1);
        fitMarkers.appendChild(marker);
    }

    if (fractionalPart > 0.01) {
        var partialMarker = document.createElement("div");
        partialMarker.className = "fit-marker";
        partialMarker.style.left = ((wholeParts / fitCount) * 100) + "%";
        partialMarker.style.width = ((fractionalPart / fitCount) * 100) + "%";
        partialMarker.style.background = "linear-gradient(135deg, #f59e0b, #fbbf24)";
        partialMarker.style.opacity = "0";
        partialMarker.style.borderRight = "none";
        fitMarkers.appendChild(partialMarker);
    }

    fitContainer.appendChild(fitMarkers);
    bar3Group.appendChild(bar3Label);
    bar3Group.appendChild(fitContainer);
    visualArea.appendChild(bar3Group);

    visualCaption.textContent = a + "/" + b + " ÷ " + c + "/" + d + " = " +
        result.correctNumerator + "/" + result.correctDenominator +
        " (the second fraction fits " + fitCount.toFixed(2) + " times into the first)";

    setTimeout(function() {
        bar1Fill.style.width = ((firstVal / maxVal) * 100) + "%";
        bar1Fill.textContent = a + "/" + b;
    }, 100);

    setTimeout(function() {
        bar2Fill.style.width = ((secondVal / maxVal) * 100) + "%";
        bar2Fill.textContent = c + "/" + d;
    }, 400);

    var markers = fitMarkers.querySelectorAll(".fit-marker");
    markers.forEach(function(m, index) {
        setTimeout(function() {
            m.style.opacity = "1";
            m.style.transition = "opacity 0.3s ease";
        }, 700 + (index * 200));
    });
}


function showExplanation(steps) {
    explanationCard.style.display = "block";
    stepsList.innerHTML = "";

    steps.forEach(function(step, index) {
        var stepItem = document.createElement("div");
        stepItem.className = "step-item";
        stepItem.style.animationDelay = (index * 0.15) + "s";

        var stepNumber = document.createElement("div");
        stepNumber.className = "step-number";
        stepNumber.textContent = (index + 1);

        var stepContent = document.createElement("div");
        stepContent.className = "step-content";

        var stepTitle = document.createElement("div");
        stepTitle.className = "step-title";
        stepTitle.textContent = step.title;

        var stepDetail = document.createElement("div");
        stepDetail.className = "step-detail";
        stepDetail.textContent = step.detail;

        stepContent.appendChild(stepTitle);
        stepContent.appendChild(stepDetail);
        stepItem.appendChild(stepNumber);
        stepItem.appendChild(stepContent);
        stepsList.appendChild(stepItem);
    });
}


function resetTimer() {
    clearInterval(timerInterval);

    if (level === "easy") timeLeft = 30;
    else if (level === "medium") timeLeft = 25;
    else timeLeft = 20;

    timerDisplay.textContent = timeLeft;
    timerDisplay.classList.remove("timer-warning");

    timerInterval = setInterval(function() {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 5) timerDisplay.classList.add("timer-warning");

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleTimeUp();
        }
    }, 1000);
}


function handleTimeUp() {
    var userNum = answerNumInput.value.trim();
    var userDen = answerDenInput.value.trim();

    if (userNum === "" || userDen === "" || parseInt(userDen) === 0) {
        var requestData = {
            a: currentProblem.a, b: currentProblem.b,
            c: currentProblem.c, d: currentProblem.d,
            userNumerator: 0, userDenominator: 1
        };

        fetch(CONFIG.API_BASE + "/check.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
        })
        .then(function(r) { return r.json(); })
        .then(function(result) { showFeedback(result); })
        .catch(function() { showFeedback(checkLocalAnswer(requestData)); });
    } else {
        submitAnswer();
    }
}


function showResults() {
    clearInterval(timerInterval);
    progressBar.style.width = "100%";

    var wrong = totalQuestions - score;
    var percentage = Math.round((score / totalQuestions) * 100);

    resultsScore.textContent = "You scored " + score + "/" + totalQuestions;
    resultCorrect.textContent = score;
    resultWrong.textContent = wrong;
    resultPercentage.textContent = percentage + "%";

    if (percentage >= 80) {
        resultsIcon.textContent = "🏆";
        resultsTitle.textContent = "Amazing!";
        resultsMessage.textContent = "You're a Fraction Master! Outstanding performance! 🌟";
    } else if (percentage >= 60) {
        resultsIcon.textContent = "🎉";
        resultsTitle.textContent = "Great Job!";
        resultsMessage.textContent = "You're getting really good at fraction division! Keep it up! 💪";
    } else if (percentage >= 40) {
        resultsIcon.textContent = "👍";
        resultsTitle.textContent = "Good Effort!";
        resultsMessage.textContent = "You're improving! Practice makes perfect. Try again! 📚";
    } else {
        resultsIcon.textContent = "💡";
        resultsTitle.textContent = "Keep Learning!";
        resultsMessage.textContent = "Fraction division takes practice. Review the steps and try again! 🚀";
    }

    showScreen(resultsScreen);
}


function shakeCard() {
    var card = document.querySelector(".game-card");
    card.classList.add("shake");
    setTimeout(function() { card.classList.remove("shake"); }, 500);
}
