import { Router } from "express";

import { login, logout, me, refresh } from "../../controllers/auth.controller.js";
import authenticate from "../../middlewares/authenticate.js";
import validateRequest from "../../middlewares/validateRequest.js";
import { loginValidation } from "../../validators/auth.validator.js";

const router = Router();

router.post("/login", loginValidation, validateRequest, login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authenticate, me);

export default router;
