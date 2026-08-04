# Database Design Notes

Schema lives at `backend/prisma/schema.prisma`. 12 models, matching the brief's required tables (Users, Hotels, Rooms, Bookings, Payments, Reviews, Employees, Amenities, Room Images, Invoices, Notifications, Audit Logs) plus a few supporting join/lookup tables.

## Key decisions

- **UUID primary keys everywhere** — safer to expose in URLs than sequential ints, and merge-friendly across environments.
- **`User` vs `Employee` split** — every account (guest or staff) is a `User`; staff additionally get an `Employee` row with job title, department, hire date, salary. Keeps the guest signup path lightweight while giving staff records room to grow.
- **`Amenity` as a shared lookup table** — joined to both `Hotel` and `Room` through explicit join tables (`HotelAmenity`, `RoomAmenity`) rather than a plain `@relation` many-to-many, so we can attach metadata (e.g. a per-room surcharge) later without a migration.
- **Images as their own tables** (`HotelImage`, `RoomImage`, `ReviewImage`) rather than a string array — each row stores both the `url` and Cloudinary's `publicId`, since deleting/replacing an image on Cloudinary requires the `publicId`, not just the URL.
- **Cascade rules**:
  - `onDelete: Cascade` — child rows that make no sense without the parent (a hotel's images, a booking's payments, a user's notifications).
  - `onDelete: Restrict` on `Booking.room` — you should not be able to delete a room that has bookings tied to it; it must be handled explicitly (e.g. reassign or block deletion) rather than silently cascading and destroying booking history.
  - `onDelete: SetNull` — links where the parent may legitimately disappear without invalidating the child (an employee's hotel, a review's linked booking, an audit log's user if the account is later deleted).
- **`Booking` has no unique constraint against overlapping dates** — Postgres doesn't expose a native date-range exclusion constraint through Prisma's schema language. Overlap prevention is enforced at the service layer (`services/booking.service.js`, module 4) with a transaction that checks for conflicting `CONFIRMED`/`CHECKED_IN` bookings before creating a new one.
- **`Invoice` is 1:1 with `Booking`** — one invoice per booking, generated after successful payment, holding a snapshot of subtotal/tax/total so later price changes on the room never retroactively alter a past invoice.
- **Indexes** — added on every foreign key, plus the columns we know will drive search/filter/sort: `Hotel.city`, `Room.status`, `Room.pricePerNight`, `Booking.status`, `Booking(roomId, checkIn, checkOut)` for availability lookups, and `Notification(userId, isRead)` for the notification bell.
- **`AuditLog.metadata` as `Json`** — flexible payload per action type (e.g. `{ from: "AVAILABLE", to: "MAINTENANCE" }` for a room status change) without a rigid column-per-action-type schema.
- **Money as `Decimal(10,2)`**, never `Float` — avoids floating-point rounding errors on prices/totals.

## Next step

Module 4: the Express backend — app bootstrap, error handling, and the first working CRUD endpoints (Hotels, Rooms) wired to this schema via Prisma Client.
