const { ExamModel } = require("../model");

const list = (userId) => ExamModel.find({ user: userId }).sort({ startAt: 1 }).limit(1000);
const create = (data) => ExamModel.create(data);
const update = (id, userId, data) =>
  ExamModel.findOneAndUpdate({ _id: id, user: userId }, data, { new: true, runValidators: true });
const remove = (id, userId) => ExamModel.findOneAndDelete({ _id: id, user: userId });

module.exports = { list, create, update, remove };
