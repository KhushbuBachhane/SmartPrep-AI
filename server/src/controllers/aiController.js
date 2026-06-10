import Resume from '../models/Resume.js';
import JobDescription from '../models/JobDescription.js';
import InterviewSession from '../models/InterviewSession.js';
import {
  generateInterviewQuestions,
  generateSampleAnswers,
  evaluateAnswer,
} from '../services/geminiService.js';

const getContext = async (userId, jobDescriptionId) => {
  const resume = await Resume.findOne({ userId }).sort({ uploadedAt: -1 });
  if (!resume) {
    throw new Error('Please upload your resume first');
  }

  let jobDescription = '';
  if (jobDescriptionId) {
    const job = await JobDescription.findOne({ _id: jobDescriptionId, userId });
    if (!job) throw new Error('Job description not found');
    jobDescription = job.description;
  }

  return { resumeText: resume.resumeText, jobDescription, jobDescriptionId };
};

export const generateQuestions = async (req, res) => {
  try {
    const { jobDescriptionId } = req.body;
    const { resumeText, jobDescription, jobDescriptionId: jobId } = await getContext(
      req.user._id,
      jobDescriptionId
    );

    if (!jobDescription?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please add a job description before generating questions',
      });
    }

    const questions = await generateInterviewQuestions(resumeText, jobDescription);

    const session = await InterviewSession.create({
      userId: req.user._id,
      jobDescriptionId: jobId,
      questions,
      sessionType: 'generated',
      createdAt: new Date(),
    });

    res.json({
      success: true,
      data: {
        sessionId: session._id,
        questions,
      },
    });
  } catch (error) {
    res.status(error.message.includes('resume') ? 400 : 500).json({
      success: false,
      message: error.message || 'Failed to generate questions',
    });
  }
};

export const generateAnswers = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: req.user._id,
    });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const { resumeText, jobDescription } = await getContext(
      req.user._id,
      session.jobDescriptionId
    );

    const questionsWithAnswers = await generateSampleAnswers(
      session.questions,
      resumeText,
      jobDescription
    );

    session.questions = questionsWithAnswers;
    await session.save();

    res.json({
      success: true,
      data: {
        sessionId: session._id,
        questions: questionsWithAnswers,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate answers',
    });
  }
};

export const evaluateUserAnswer = async (req, res) => {
  try {
    const { sessionId, questionId, userAnswer } = req.body;
    if (!userAnswer?.trim()) {
      return res.status(400).json({ success: false, message: 'Answer is required' });
    }

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: req.user._id,
    });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const question = session.questions.find((q) => q.id === questionId);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const { resumeText, jobDescription } = await getContext(
      req.user._id,
      session.jobDescriptionId
    );

    const evaluation = await evaluateAnswer({
      question: question.question,
      userAnswer: userAnswer.trim(),
      resumeText,
      jobDescription,
      category: question.category,
    });

    const answerRecord = {
      questionId,
      question: question.question,
      userAnswer: userAnswer.trim(),
      score: evaluation.score,
      strengths: evaluation.strengths || [],
      weaknesses: evaluation.weaknesses || [],
      improvedAnswer: evaluation.improvedAnswer || '',
      feedback: evaluation.feedback || '',
    };

    const existingIdx = session.answers.findIndex((a) => a.questionId === questionId);
    if (existingIdx >= 0) {
      session.answers[existingIdx] = answerRecord;
    } else {
      session.answers.push(answerRecord);
    }

    if (session.answers.length > 0) {
      const total = session.answers.reduce((sum, a) => sum + (a.score || 0), 0);
      session.averageScore = Math.round((total / session.answers.length) * 10) / 10;
      session.feedback = `Completed ${session.answers.length} of ${session.questions.length} questions. Average score: ${session.averageScore}/10`;
      session.sessionType = 'mock';
    }

    await session.save();

    res.json({
      success: true,
      data: {
        evaluation: answerRecord,
        sessionStats: {
          averageScore: session.averageScore,
          answeredCount: session.answers.length,
          totalQuestions: session.questions.length,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to evaluate answer',
    });
  }
};
