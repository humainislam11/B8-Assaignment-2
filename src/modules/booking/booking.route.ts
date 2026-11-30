import { Router } from "express";
import auth from "../../middleware/auth.js";
import { bookingController } from "./booking.controller.js";

const router = Router();

router.post("/", auth("attendee", "organizer"), bookingController.createBooking);
router.get("/", auth(), bookingController.getUserBookings);
router.patch("/:id/cancel", auth(), bookingController.cancelBooking);

export const bookingRouter = router;