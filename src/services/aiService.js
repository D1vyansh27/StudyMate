const wait = (milliseconds) => {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
};

const cleanText = (text) => {
  return text.replace(/\s+/g, " ").trim();
};

const splitSentences = (text) => {
  return cleanText(text)
    .split(/[.!?]+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 10);
};

const getKeywords = (text) => {
  const ignoredWords = [
    "this",
    "that",
    "with",
    "from",
    "have",
    "will",
    "your",
    "about",
    "which",
    "when",
    "where",
    "what",
    "there",
    "their",
    "they",
    "them",
    "into",
    "used",
    "using",
    "also",
    "more",
    "than",
    "such",
    "these",
    "those",
    "because",
    "through",
    "after",
    "before",
    "while",
    "during",
    "each",
    "most",
    "some",
    "only",
    "other",
  ];

  const words = cleanText(text)
    .toLowerCase()
    .match(/[a-z]{4,}/g);

  if (!words) {
    return [];
  }

  const usefulWords = words.filter((word) => !ignoredWords.includes(word));

  const uniqueWords = [...new Set(usefulWords)];

  return uniqueWords.slice(0, 8);
};

const makeQuestion = (sentence, index, difficulty) => {
  const keywords = getKeywords(sentence);
  const mainKeyword = keywords[index % keywords.length] || "this topic";

  if (difficulty === "hard") {
    return `Explain the role and importance of ${mainKeyword} based on the given material.`;
  }

  if (difficulty === "medium") {
    return `How is ${mainKeyword} described in the study material?`;
  }

  return `What is ${mainKeyword}?`;
};

const generateSummary = async (material) => {
  await wait(700);

  const sentences = splitSentences(material);

  if (sentences.length === 0) {
    return "Please add more detailed study material to generate a summary.";
  }

  const selectedSentences = sentences.slice(0, 3);

  return selectedSentences.join(". ") + ".";
};

const generateQuestions = async (
  material,
  count = 5,
  difficulty = "easy"
) => {
  await wait(800);

  const sentences = splitSentences(material);

  if (sentences.length === 0) {
    return [];
  }

  return Array.from({ length: count }, (_, index) => {
    const sentence = sentences[index % sentences.length];

    return {
      id: `question-${Date.now()}-${index}`,
      question: makeQuestion(sentence, index, difficulty),
      answer: sentence,
      difficulty,
    };
  });
};

const generateMCQs = async (material, count = 5, difficulty = "easy") => {
  await wait(900);

  const keywords = getKeywords(material);
  const sentences = splitSentences(material);

  if (keywords.length === 0 || sentences.length === 0) {
    return [];
  }

  return Array.from({ length: count }, (_, index) => {
    const keyword = keywords[index % keywords.length];
    const correctAnswer = sentences[index % sentences.length];

    const options = [
      correctAnswer,
      `${keyword} is not discussed in the material.`,
      `${keyword} is only used for database storage.`,
      `${keyword} has no role in the selected topic.`,
    ];

    return {
      id: `mcq-${Date.now()}-${index}`,
      question: `Which statement is correct about ${keyword}?`,
      options: options.sort(() => Math.random() - 0.5),
      correctAnswer,
      difficulty,
    };
  });
};

export { generateSummary, generateQuestions, generateMCQs };