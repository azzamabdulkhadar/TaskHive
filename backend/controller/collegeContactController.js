const { collegeContactDAO } = require("../dao");

const ALLOWED = ["name","role","category","phone","email","location","notes","isFavorite"];
const pick = (body) => Object.fromEntries(Object.entries(body || {}).filter(([k]) => ALLOWED.includes(k)));

const list = async (req, res, next) => {
  try {
    const contacts = await collegeContactDAO.list(req.user._id);
    res.json({ success: true, message: "Contacts fetched successfully.", data: { contacts } });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (!data.name) return res.status(400).json({ success: false, message: "Name is required.", data: null });
    const contact = await collegeContactDAO.create({ ...data, user: req.user._id });
    res.status(201).json({ success: true, message: "Contact created successfully.", data: { contact } });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const contact = await collegeContactDAO.update(req.params.id, req.user._id, pick(req.body));
    if (!contact) return res.status(404).json({ success: false, message: "Contact not found.", data: null });
    res.json({ success: true, message: "Contact updated successfully.", data: { contact } });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const contact = await collegeContactDAO.remove(req.params.id, req.user._id);
    if (!contact) return res.status(404).json({ success: false, message: "Contact not found.", data: null });
    res.json({ success: true, message: "Contact deleted successfully.", data: null });
  } catch (error) {
    next(error);
  }
};

module.exports = { list, create, update, remove };
