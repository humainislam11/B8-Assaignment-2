import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";


const router = Router();

router.post("/",auth(USER_ROLE.organizer),eventController.createEvent);

router.get("/",eventController.getAllEvents);
router.get("/:id",eventController.getSingleEvent);
router.put("/:id", auth("organizer"), eventController.updateEvent);

export const eventRouter = router;
