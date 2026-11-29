import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response,next: NextFunction) => {
  try {
      const organizerId = req.user!.id;
    const result = await eventService.createEventIntoDB(req.body,organizerId)
    
    sendResponse(res,{
        statusCode: 201,
        success: true,
        message: "Event created successfully",
        data: result
    })
  } catch (error: any) {
      next(error)
    
  }
};

export const eventController = {
    createEvent,
}