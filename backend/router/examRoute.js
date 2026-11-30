const express = require("express");
const router = express.Router();
const { examController } = require("../controller");
const { authenticate } = require("../middleware");

router.use(authenticate);

router.get("/", examController.list);
router.post("/", examController.create);
router.patch("/:id", examController.update);
router.delete("/:id", examController.remove);

module.exports = router;
