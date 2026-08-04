import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

const SALT_ROUNDS = 12;

export const employeeService = {
  async list({ page = 1, limit = 20 } = {}) {
    const [items, total] = await prisma.$transaction([
      prisma.employee.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
          hotel: { select: { id: true, name: true } },
        },
      }),
      prisma.employee.count(),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async getById(id) {
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: { user: true, hotel: true },
    });
    if (!employee) throw new ApiError(404, "Employee not found");
    return employee;
  },

  /**
   * Staff accounts are created here rather than through /auth/register —
   * a guest self-registers; a staff member is provisioned by an admin,
   * with the role and employment details set at creation time.
   */
  async create({ firstName, lastName, email, password, role, hotelId, jobTitle, department, hireDate, salary }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ApiError(409, "An account with this email already exists");

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    return prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash,
        role,
        isEmailVerified: true, // staff accounts are provisioned, not self-verified
        employee: {
          create: { hotelId, jobTitle, department, hireDate, salary },
        },
      },
      include: { employee: true },
    });
  },

  async update(id, data) {
    await this.getById(id);
    return prisma.employee.update({ where: { id }, data });
  },

  async remove(id) {
    const employee = await this.getById(id);
    // Deactivate rather than delete: keeps booking/audit history intact
    // and matches the EmploymentStatus enum's intent.
    await prisma.employee.update({ where: { id }, data: { status: "TERMINATED" } });
    await prisma.user.update({ where: { id: employee.userId }, data: { isActive: false } });
  },
};
