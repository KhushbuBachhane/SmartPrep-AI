import { GoogleGenerativeAI } from '@google/generative-ai';

const getModel = () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash'
  });
};

const parseJSON = (text) => {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
};

export const generateInterviewQuestions = async (resumeText, jobDescription) => {
  const model = getModel();
  const prompt = `You are an expert technical interviewer and career coach.

Based on the following RESUME and JOB DESCRIPTION, generate personalized interview questions.

RESUME:
${resumeText.slice(0, 8000)}

JOB DESCRIPTION:
${jobDescription.slice(0, 4000)}

Generate exactly:
- 10 HR Questions
- 10 Technical Questions (aligned with job requirements and resume skills)
- 5 Behavioral Questions (STAR format friendly)
- 5 Project-based Questions (based on projects in resume)

Return ONLY valid JSON in this exact structure (no markdown):
{
  "hr": [{"id": "hr-1", "question": "..."}],
  "technical": [{"id": "tech-1", "question": "..."}],
  "behavioral": [{"id": "beh-1", "question": "..."}],
  "project": [{"id": "proj-1", "question": "..."}]
}

Each item must have unique id and a clear, specific question.`;

  const result = await model.generateContent(prompt);
  const data = parseJSON(result.response.text());
  return flattenQuestions(data);
};

const flattenQuestions = (data) => {
  const categories = [
    { key: 'hr', category: 'hr' },
    { key: 'technical', category: 'technical' },
    { key: 'behavioral', category: 'behavioral' },
    { key: 'project', category: 'project' },
  ];
  const questions = [];
  for (const { key, category } of categories) {
    (data[key] || []).forEach((q, i) => {
      questions.push({
        id: q.id || `${category}-${i + 1}`,
        category,
        question: q.question,
        sampleAnswer: '',
      });
    });
  }
  return questions;
};

export const generateSampleAnswers = async (questions, resumeText, jobDescription) => {
  const model = getModel();
  const questionList = questions
    .map((q) => `[${q.id}] (${q.category}): ${q.question}`)
    .join('\n');

  const prompt = `You are an expert interview coach. Generate ideal sample answers for these interview questions.

RESUME (context):
${resumeText.slice(0, 4000)}

JOB DESCRIPTION:
${jobDescription.slice(0, 2000)}

QUESTIONS:
${questionList}

Return ONLY valid JSON array (no markdown):
[
  {"id": "hr-1", "sampleAnswer": "detailed professional answer..."}
]

Provide concise but complete answers (2-4 paragraphs each) tailored to the candidate's resume.`;

  const result = await model.generateContent(prompt);
  const answers = parseJSON(result.response.text());
  const answerMap = Object.fromEntries(answers.map((a) => [a.id, a.sampleAnswer]));
  return questions.map((q) => ({
    ...q,
    sampleAnswer: answerMap[q.id] || q.sampleAnswer || '',
  }));
};

export const evaluateAnswer = async ({
  question,
  userAnswer,
  resumeText,
  jobDescription,
  category,
}) => {
  const model = getModel();
  const prompt = `You are a senior interviewer evaluating a mock interview answer.

RESUME CONTEXT:
${(resumeText || '').slice(0, 3000)}

JOB DESCRIPTION:
${(jobDescription || '').slice(0, 1500)}

QUESTION CATEGORY: ${category}
QUESTION: ${question}

CANDIDATE'S ANSWER:
${userAnswer}

Evaluate the answer and return ONLY valid JSON (no markdown):
{
  "score": <number 0-10, one decimal allowed>,
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "improvedAnswer": "A polished improved version of their answer",
  "feedback": "2-3 sentence overall feedback"
}

Be fair but constructive. Score based on relevance, structure, specificity, and alignment with the role.`;

  const result = await model.generateContent(prompt);
  return parseJSON(result.response.text());
};
