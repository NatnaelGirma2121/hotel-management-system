import { bookingService } from "../services/booking.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";

export const bookingController = {
  create: asyncHandler(async (req, res) => {
    const booking = await bookingService.create(req.user.id, req.body);
    sendResponse(res, 201, booking);
  }),

  getById: asyncHandler(async (req, res) => {
    const booking = await bookingService.getById(req.params.id, req.user);
    sendResponse(res, 200, booking);
  }),

  listMine: asyncHandler(async (req, res) => {
    const { items, meta } = await bookingService.listMine(req.user.id, req.query);
    sendResponse(res, 200, items, meta);
  }),

  listAll: asyncHandler(async (req, res) => {
    const { items, meta } = await bookingService.listAll(req.query);
    sendResponse(res, 200, items, meta);
  }),

  cancel: asyncHandler(async (req, res) => {
    const booking = await bookingService.cancel(req.params.id, req.user, req.body.reason);
    sendResponse(res, 200, booking);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const booking = await bookingService.updateStatus(req.params.id, req.body.status);
    sendResponse(res, 200, booking);
  }),
};
