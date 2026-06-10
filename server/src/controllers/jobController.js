import JobDescription from '../models/JobDescription.js';

export const createJobDescription = async (req, res) => {
  const { description, title } = req.body;
  if (!description?.trim()) {
    return res.status(400).json({ success: false, message: 'Description is required' });
  }

  const job = await JobDescription.create({
    userId: req.user._id,
    description: description.trim(),
    title: title?.trim() || 'Job Description',
    createdAt: new Date(),
  });

  res.status(201).json({ success: true, data: job });
};

export const getJobDescriptions = async (req, res) => {
  const jobs = await JobDescription.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: jobs });
};

export const getJobDescription = async (req, res) => {
  const job = await JobDescription.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job description not found' });
  }
  res.json({ success: true, data: job });
};

export const deleteJobDescription = async (req, res) => {
  const job = await JobDescription.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job description not found' });
  }
  res.json({ success: true, message: 'Job description deleted' });
};
