import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

const slugify = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const hotelService = {
  async list({ city, minRating, page, limit }) {
    const where = {
      isPublished: true,
      ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
      ...(minRating ? { starRating: { gte: minRating } } : {}),
    };

    const [items, total] = await prisma.$transaction([
      prisma.hotel.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          images: { where: { isCover: true }, take: 1 },
          _count: { select: { rooms: true, reviews: true } },
        },
      }),
      prisma.hotel.count({ where }),
    ]);

    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  async getById(id) {
    const hotel = await prisma.hotel.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        amenities: { include: { amenity: true } },
        rooms: { include: { images: true } },
        reviews: {
          where: { status: "APPROVED" },
          include: { user: { select: { firstName: true, lastName: true, avatarUrl: true } } },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });
    if (!hotel) throw new ApiError(404, "Hotel not found");
    return hotel;
  },

  async create(data) {
    const { amenityIds, ...rest } = data;
    const baseSlug = slugify(rest.name);
    // Ensure slug uniqueness by suffixing a short random string on collision.
    const existing = await prisma.hotel.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Math.random().toString(36).slice(2, 7)}` : baseSlug;

    return prisma.hotel.create({
      data: {
        ...rest,
        slug,
        ...(amenityIds?.length
          ? { amenities: { create: amenityIds.map((amenityId) => ({ amenityId })) } }
          : {}),
      },
    });
  },

  async update(id, data) {
    const { amenityIds, ...rest } = data;
    await this.getById(id); // 404s if missing

    return prisma.hotel.update({
      where: { id },
      data: {
        ...rest,
        ...(amenityIds
          ? {
              amenities: {
                deleteMany: {}, // reset join rows, then re-create — simplest correct approach
                create: amenityIds.map((amenityId) => ({ amenityId })),
              },
            }
          : {}),
      },
    });
  },

  async remove(id) {
    await this.getById(id); // 404s if missing
    await prisma.hotel.delete({ where: { id } });
  },
};
