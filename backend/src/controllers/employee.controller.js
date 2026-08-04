import { employeeService } from "../services/employee.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";

export const employeeController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await employeeService.list(req.query);
    sendResponse(res, 200, items, meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const employee = await employeeService.getById(req.params.id);
    sendResponse(res, 200, employee);
  }),
  create: asyncHandler(async (req, res) => {
    const employee = await employeeService.create(req.body);
    sendResponse(res, 201, employee);
  }),
  update: asyncHandler(async (req, res) => {
    const employee = await employeeService.update(req.params.id, req.body);
    sendResponse(res, 200, employee);
  }),
  remove: asyncHandler(async (req, res) => {
    await employeeService.remove(req.params.id);
    sendResponse(res, 200, { id: req.params.id, deactivated: true });
  }),
};
