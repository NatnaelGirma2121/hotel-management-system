import { roomService } from "../services/room.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";

export const roomController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await roomService.list(req.query);
    sendResponse(res, 200, items, meta);
  }),

  getById: asyncHandler(async (req, res) => {
    const room = await roomService.getById(req.params.id);
    sendResponse(res, 200, room);
  }),

  create: asyncHandler(async (req, res) => {
    const room = await roomService.create(req.body);
    sendResponse(res, 201, room);
  }),

  update: asyncHandler(async (req, res) => {
    const room = await roomService.update(req.params.id, req.body);
    sendResponse(res, 200, room);
  }),

  remove: asyncHandler(async (req, res) => {
    await roomService.remove(req.params.id);
    sendResponse(res, 200, { id: req.params.id, deleted: true });
  }),
};
