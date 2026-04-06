import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { getDashboardOverview } from "../services/dashboard.service.js";

export const overview = asyncHandler(async (req, res) => {
  const dashboard = getDashboardOverview(req.user);

  sendSuccess(res, {
    message: "Dashboard overview fetched successfully.",
    data: dashboard,
  });
});

