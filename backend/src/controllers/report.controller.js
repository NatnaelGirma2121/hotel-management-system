import { reportService } from "../services/report.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";

export const reportController = {
  overview: asyncHandler(async (req, res) => {
    const data = await reportService.overview();
    sendResponse(res, 200, data);
  }),
};
