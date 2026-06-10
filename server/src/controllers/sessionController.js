import InterviewSession from '../models/InterviewSession.js';

export const getSessions = async (req, res) => {
  const sessions = await InterviewSession.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .select('-__v');
  res.json({ success: true, data: sessions });
};

export const getSession = async (req, res) => {
  const session = await InterviewSession.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!session) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }
  res.json({ success: true, data: session });
};

export const deleteSession = async (req, res) => {
  const session = await InterviewSession.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!session) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }
  res.json({ success: true, message: 'Session deleted' });
};
