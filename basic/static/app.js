const form = document.querySelector("#setup-form");
const categoryButtons = [...document.querySelectorAll(".category-option")];
const topicSelect = document.querySelector("#topic");
const difficultySelect = document.querySelector("#difficulty");
const roleInput = document.querySelector("#role");
const questionCard = document.querySelector("#question-card");
const questionContent = document.querySelector("#question-content");
const emptyState = document.querySelector("#empty-state");
const answerCard = document.querySelector("#answer-card");
const feedbackCard = document.querySelector("#feedback-card");
const answerInput = document.querySelector("#answer");
const toast = document.querySelector("#toast");
const generateButton = document.querySelector("#generate-button");
const evaluateButton = document.querySelector("#evaluate-button");

let options;
let category = "Technical";
let currentQuestion;
let toastTimer;

async function api(path, body) {
  const response = await fetch(path, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Something went wrong. Please try again.");
  return data;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function updateTopics() {
  const topics = options?.topics?.[category] || [];
  topicSelect.replaceChildren(...topics.map((topic) => {
    const option = document.createElement("option");
    option.value = topic;
    option.textContent = topic;
    return option;
  }));
}

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    category = button.dataset.category;
    categoryButtons.forEach((item) => item.classList.toggle("selected", item === button));
    updateTopics();
  });
});

function showQuestion(question) {
  currentQuestion = question;
  emptyState.classList.add("hidden");
  questionContent.classList.remove("hidden");
  answerCard.classList.remove("hidden");
  feedbackCard.classList.add("hidden");
  document.querySelector("#question-category").textContent = question.category;
  document.querySelector("#question-difficulty").textContent = question.difficulty;
  document.querySelector("#question-topic").textContent = question.topic;
  document.querySelector("#question-text").textContent = question.text;
  const list = document.querySelector("#focus-list");
  list.replaceChildren(...question.focus_points.map((point) => {
    const item = document.createElement("li");
    item.textContent = point;
    return item;
  }));
  answerInput.value = "";
  document.querySelector("#word-count").textContent = "0 words";
}

async function generateQuestion() {
  generateButton.disabled = true;
  generateButton.querySelector("span").textContent = "Finding your question...";
  try {
    const question = await api("/api/student/session/question", {
      category,
      difficulty: difficultySelect.value,
      topic: topicSelect.value,
      role: roleInput.value.trim(),
    });
    showQuestion(question);
  } catch (error) {
    showToast(error.message);
  } finally {
    generateButton.disabled = false;
    generateButton.querySelector("span").textContent = "Generate my question";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  generateQuestion();
});
document.querySelector("#new-question-button").addEventListener("click", generateQuestion);

answerInput.addEventListener("input", () => {
  const count = answerInput.value.trim().match(/\b[\w'-]+\b/g)?.length || 0;
  document.querySelector("#word-count").textContent = `${count} ${count === 1 ? "word" : "words"}`;
  feedbackCard.classList.add("hidden");
});

function makeList(items) {
  const list = document.createElement("ul");
  items.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    list.append(item);
  });
  return list;
}

function renderFeedback(result) {
  feedbackCard.replaceChildren();
  const top = document.createElement("div");
  top.className = "feedback-top";
  const title = document.createElement("h3");
  title.className = "feedback-title";
  title.textContent = "A little feedback";
  const score = document.createElement("div");
  score.className = "score-wrap";
  const ring = document.createElement("span");
  ring.className = "score-ring";
  ring.textContent = result.score;
  const caption = document.createElement("span");
  caption.className = "score-caption";
  caption.textContent = result.score_label;
  score.append(ring, caption);
  top.append(title, score);

  const columns = document.createElement("div");
  columns.className = "feedback-columns";
  for (const [heading, symbol, content, cssClass] of [
    ["WHAT LANDED", "✓", result.strengths, "good"],
    ["TRY NEXT TIME", "↗", result.improvements, "work"],
  ]) {
    const column = document.createElement("div");
    column.className = "feedback-column";
    const h4 = document.createElement("h4");
    const mark = document.createElement("span");
    mark.className = cssClass;
    mark.textContent = symbol;
    h4.append(mark, document.createTextNode(heading));
    column.append(h4, makeList(content));
    columns.append(column);
  }
  const framework = document.createElement("div");
  framework.className = "framework";
  const label = document.createElement("strong");
  label.textContent = "A structure to try: ";
  framework.append(label, document.createTextNode(result.framework));
  feedbackCard.append(top, columns, framework);
  feedbackCard.classList.remove("hidden");
}

evaluateButton.addEventListener("click", async () => {
  if (!currentQuestion) return;
  evaluateButton.disabled = true;
  evaluateButton.firstChild.textContent = "Reviewing your answer...";
  try {
    const result = await api("/api/student/session/evaluate", {
      question_id: currentQuestion.id,
      answer: answerInput.value,
    });
    renderFeedback(result);
  } catch (error) {
    showToast(error.message);
  } finally {
    evaluateButton.disabled = false;
    evaluateButton.firstChild.textContent = "Get my feedback ";
  }
});

api("/api/student/options")
  .then((data) => {
    options = data;
    updateTopics();
  })
  .catch((error) => showToast(error.message));
