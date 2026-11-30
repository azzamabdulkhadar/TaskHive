const { CollegeContactModel } = require("../model");

const list = (userId) => CollegeContactModel.find({ user: userId }).sort({ isFavorite: -1, name: 1 }).limit(1000);
const create = (data) => CollegeContactModel.create(data);
const update = (id, userId, data) =>
  CollegeContactModel.findOneAndUpdate({ _id: id, user: userId }, data, { new: true, runValidators: true });
const remove = (id, userId) => CollegeContactModel.findOneAndDelete({ _id: id, user: userId });

module.exports = { list, create, update, remove };
