import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    id: String,
    category: {
      type: String,
      enum: ['hr', 'technical', 'behavioral', 'project'],
    },
    question: String,
    sampleAnswer: String,
  },
  { _id: false }
);

const mockAnswerSchema = new mongoose.Schema(
  {
    questionId: String,
    question: String,
    userAnswer: String,
    score: Number,
    strengths: [String],
    weaknesses: [String],
    improvedAnswer: String,
    feedback: String,
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobDescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobDescription',
    },
    questions: [questionSchema],
    answers: [mockAnswerSchema],
    averageScore: {
      type: Number,
      default: 0,
    },
    feedback: {
      type: String,
      default: '',
    },
    sessionType: {
      type: String,
      enum: ['generated', 'mock'],
      default: 'generated',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;
