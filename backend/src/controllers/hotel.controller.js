import { hotelService } from "../services/hotel.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";

export const hotelController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await hotelService.list(req.query);
    sendResponse(res, 200, items, meta);
  }),

  getById: asyncHandler(async (req, res) => {
    const hotel = await hotelService.getById(req.params.id);
    sendResponse(res, 200, hotel);
  }),

  create: asyncHandler(async (req, res) => {
    const hotel = await hotelService.create(req.body);
    sendResponse(res, 201, hotel);
  }),

  update: asyncHandler(async (req, res) => {
    const hotel = await hotelService.update(req.params.id, req.body);
    sendResponse(res, 200, hotel);
  }),

  remove: asyncHandler(async (req, res) => {
    await hotelService.remove(req.params.id);
    sendResponse(res, 200, { id: req.params.id, deleted: true });
  }),
};
