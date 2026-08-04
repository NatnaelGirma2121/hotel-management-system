import { userService } from "../services/user.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";

export const userController = {
  listCustomers: asyncHandler(async (req, res) => {
    const { items, meta } = await userService.listCustomers(req.query);
    sendResponse(res, 200, items, meta);
  }),
};
