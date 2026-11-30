const { examDAO } = require("../dao");

const ALLOWED = ["subject","code","type","startAt","durationMin","room","notes"];
const pick = (body) => Object.fromEntries(Object.entries(body || {}).filter(([k]) => ALLOWED.includes(k)));

const list = async (req, res, next) => {
  try {
    const exams = await examDAO.list(req.user._id);
    res.json({ success: true, message: "Exams fetched successfully.", data: { exams } });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (!data.subject) return res.status(400).json({ success: false, message: "Subject is required.", data: null });
    if (!data.startAt) return res.status(400).json({ success: false, message: "Date and time are required.", data: null });
    const exam = await examDAO.create({ ...data, user: req.user._id });
    res.status(201).json({ success: true, message: "Exam created successfully.", data: { exam } });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const exam = await examDAO.update(req.params.id, req.user._id, pick(req.body));
    if (!exam) return res.status(404).json({ success: false, message: "Exam not found.", data: null });
    res.json({ success: true, message: "Exam updated successfully.", data: { exam } });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const exam = await examDAO.remove(req.params.id, req.user._id);
    if (!exam) return res.status(404).json({ success: false, message: "Exam not found.", data: null });
    res.json({ success: true, message: "Exam deleted successfully.", data: null });
  } catch (error) {
    next(error);
  }
};

module.exports = { list, create, update, remove };
