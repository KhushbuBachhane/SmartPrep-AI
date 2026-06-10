import fs from 'fs';
import pdf from 'pdf-parse';
import Resume from '../models/Resume.js';

export const uploadResume = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a PDF resume' });
  }

  try {
    const buffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(buffer);
    const resumeText = pdfData.text?.trim();

    if (!resumeText || resumeText.length < 50) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Could not extract enough text from PDF. Try a text-based PDF.',
      });
    }

    await Resume.findOneAndDelete({ userId: req.user._id });
    const resume = await Resume.create({
      userId: req.user._id,
      resumeText,
      fileName: req.file.originalname,
      uploadedAt: new Date(),
    });

    fs.unlinkSync(req.file.path);

    res.status(201).json({
      success: true,
      data: {
        _id: resume._id,
        resumeText: resume.resumeText,
        fileName: resume.fileName,
        uploadedAt: resume.uploadedAt,
        preview: resume.resumeText.slice(0, 500) + '...',
      },
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: error.message || 'Failed to parse PDF' });
  }
};

export const saveResumeText = async (req, res) => {
  const { resumeText } = req.body;
  if (!resumeText?.trim() || resumeText.trim().length < 50) {
    return res.status(400).json({
      success: false,
      message: 'Resume text must be at least 50 characters',
    });
  }

  await Resume.findOneAndDelete({ userId: req.user._id });
  const resume = await Resume.create({
    userId: req.user._id,
    resumeText: resumeText.trim(),
    fileName: 'pasted-resume.txt',
    uploadedAt: new Date(),
  });

  res.status(201).json({
    success: true,
    data: {
      _id: resume._id,
      resumeText: resume.resumeText,
      fileName: resume.fileName,
      uploadedAt: resume.uploadedAt,
      preview: resume.resumeText.slice(0, 500) + '...',
    },
  });
};

export const getResume = async (req, res) => {
  const resume = await Resume.findOne({ userId: req.user._id }).sort({ uploadedAt: -1 });
  if (!resume) {
    return res.status(404).json({ success: false, message: 'No resume found' });
  }
  res.json({
    success: true,
    data: {
      _id: resume._id,
      resumeText: resume.resumeText,
      fileName: resume.fileName,
      uploadedAt: resume.uploadedAt,
      preview: resume.resumeText.slice(0, 500) + (resume.resumeText.length > 500 ? '...' : ''),
    },
  });
};
