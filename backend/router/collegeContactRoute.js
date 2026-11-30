const express = require("express");
const router = express.Router();
const { collegeContactController } = require("../controller");
const { authenticate } = require("../middleware");

router.use(authenticate);

router.get("/", collegeContactController.list);
router.post("/", collegeContactController.create);
router.patch("/:id", collegeContactController.update);
router.delete("/:id", collegeContactController.remove);

module.exports = router;
