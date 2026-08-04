import { reviewService } from "../services/review.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";

export const reviewController = {
  create: asyncHandler(async (req, res) => {
    const review = await reviewService.create(req.user.id, req.body);
    sendResponse(res, 201, review);
  }),
  listForModeration: asyncHandler(async (req, res) => {
    const { items, meta } = await reviewService.listForModeration(req.query);
    sendResponse(res, 200, items, meta);
  }),
  moderate: asyncHandler(async (req, res) => {
    const review = await reviewService.moderate(req.params.id, req.body.status);
    sendResponse(res, 200, review);
  }),
  remove: asyncHandler(async (req, res) => {
    await reviewService.remove(req.params.id);
    sendResponse(res, 200, { id: req.params.id, deleted: true });
  }),
};
