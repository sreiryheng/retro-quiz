// ========================================
// VARIABLES
// ========================================

let questions = [];

let currentQuestionIndex = 0;

let score = 0;

// ========================================
// HTML ELEMENTS
// ========================================

// Screens

const startScreen = document.getElementById("start-screen");

const quizScreen = document.getElementById("quiz-screen");

const resultScreen = document.getElementById("result-screen");

// Home buttons

const homeButtonQuiz = document.getElementById("home-btn-quiz");

const homeButtonResult = document.getElementById("home-btn-result");

// Quiz buttons

const startButton = document.getElementById("start-btn");

const restartButton = document.getElementById("restart-btn");

// Quiz elements

const questionText = document.getElementById("question-text");

const answersContainer = document.getElementById("answers-container");

const currentQuestion = document.getElementById("current-question");

const totalQuestions = document.getElementById("total-questions");

const scoreElement = document.getElementById("score");

const progressBar = document.getElementById("progress");

// Result elements

const finalScore = document.getElementById("final-score");

const maxScore = document.getElementById("max-score");

const resultMessage = document.getElementById("result-message");

// Quiz settings

const category = document.getElementById("category");

const difficulty = document.getElementById("difficulty");

const amount = document.getElementById("amount");

const questionType = document.getElementById("question-type");

// ========================================
// START QUIZ
// ========================================

startButton.addEventListener("click", startQuiz);

// ========================================
// RESTART QUIZ
// ========================================

restartButton.addEventListener("click", startQuiz);

// ========================================
// HOME
// ========================================

function goHome() {
  // Hide quiz

  quizScreen.classList.remove("active");

  // Hide results

  resultScreen.classList.remove("active");

  // Show settings/home

  startScreen.classList.add("active");
}

// Home from quiz

homeButtonQuiz.addEventListener("click", goHome);

// Home from results

homeButtonResult.addEventListener("click", goHome);

// ========================================
// GET QUESTIONS FROM API
// ========================================

async function getQuestions() {
  // Get selected settings

  const selectedCategory = category.value;

  const selectedDifficulty = difficulty.value;

  const selectedAmount = amount.value;

  const selectedType = questionType.value;

  // Build API URL

  const url = `https://opentdb.com/api.php?amount=${selectedAmount}&category=${selectedCategory}&difficulty=${selectedDifficulty}&type=${selectedType}`;

  console.log("API URL:", url);

  try {
    const response = await fetch(url);

    // Check request

    if (!response.ok) {
      throw new Error("Could not get questions.");
    }

    const data = await response.json();

    console.log("API response:", data);

    // Check Open Trivia response

    if (data.response_code !== 0) {
      throw new Error("No questions were found.");
    }

    // Convert API data

    questions = data.results.map((item) => {
      // Correct answer

      const correctAnswer = {
        text: decodeHTML(item.correct_answer),

        correct: true,
      };

      // Incorrect answers

      const incorrectAnswers = item.incorrect_answers.map((answer) => {
        return {
          text: decodeHTML(answer),

          correct: false,
        };
      });

      // Combine answers

      const answers = [correctAnswer, ...incorrectAnswers];

      // Randomize answers

      answers.sort(() => Math.random() - 0.5);

      return {
        question: decodeHTML(item.question),

        answers: answers,
      };
    });
  } catch (error) {
    console.error(error);

    // Return to home

    quizScreen.classList.remove("active");

    startScreen.classList.add("active");

    alert("Sorry, we couldn't load the questions. Please try again.");
  }
}

// ========================================
// DECODE HTML CHARACTERS
// ========================================

function decodeHTML(text) {
  const textArea = document.createElement("textarea");

  textArea.innerHTML = text;

  return textArea.value;
}

// ========================================
// START QUIZ FUNCTION
// ========================================

async function startQuiz() {
  // Reset quiz

  currentQuestionIndex = 0;

  score = 0;

  questions = [];

  // Reset score

  scoreElement.textContent = "0";

  // Reset progress

  progressBar.style.width = "0%";

  // Hide home

  startScreen.classList.remove("active");

  // Hide results

  resultScreen.classList.remove("active");

  // Show quiz

  quizScreen.classList.add("active");

  // Get questions

  await getQuestions();

  // Stop if API failed

  if (questions.length === 0) {
    return;
  }

  // Set question count

  totalQuestions.textContent = questions.length;

  maxScore.textContent = questions.length;

  // Show first question

  showQuestion();
}

// ========================================
// SHOW QUESTION
// ========================================

function showQuestion() {
  // Clear old answers

  answersContainer.innerHTML = "";

  // Get current question

  const question = questions[currentQuestionIndex];

  // Display question

  questionText.textContent = question.question;

  // Display question number

  currentQuestion.textContent = currentQuestionIndex + 1;

  // Create answer buttons

  question.answers.forEach((answer) => {
    const button = document.createElement("button");

    // Answer text

    button.textContent = answer.text;

    // CSS class

    button.classList.add("answer-btn");

    // Store correct answer

    if (answer.correct) {
      button.dataset.correct = "true";
    }

    // Click event

    button.addEventListener("click", selectAnswer);

    // Add button

    answersContainer.appendChild(button);
  });

  // Update progress

  updateProgress();
}

// ========================================
// SELECT ANSWER
// ========================================

function selectAnswer(event) {
  const selectedButton = event.target;

  // Is correct?

  const isCorrect = selectedButton.dataset.correct === "true";

  // Increase score

  if (isCorrect) {
    score++;

    scoreElement.textContent = score;
  }

  // Get buttons

  const answerButtons = answersContainer.querySelectorAll("button");

  // Disable buttons

  answerButtons.forEach((button) => {
    button.disabled = true;

    // Highlight correct answer

    if (button.dataset.correct === "true") {
      button.classList.add("correct");
    }
  });

  // Highlight wrong answer

  if (!isCorrect) {
    selectedButton.classList.add("wrong");
  }

  // Next question

  setTimeout(() => {
    currentQuestionIndex++;

    if (currentQuestionIndex < questions.length) {
      showQuestion();
    } else {
      showResults();
    }
  }, 1000);
}

// ========================================
// UPDATE PROGRESS
// ========================================

function updateProgress() {
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  progressBar.style.width = `${progress}%`;
}

// ========================================
// SHOW RESULTS
// ========================================

function showResults() {
  // Hide quiz

  quizScreen.classList.remove("active");

  // Show results

  resultScreen.classList.add("active");

  // Display score

  finalScore.textContent = score;

  // Display max score

  maxScore.textContent = questions.length;

  // Result message

  if (score === questions.length) {
    resultMessage.textContent = "Perfect score! 🎉";
  } else if (score >= questions.length / 2) {
    resultMessage.textContent = "Good job! 👍";
  } else {
    resultMessage.textContent = "Keep practicing! 💪";
  }
}
