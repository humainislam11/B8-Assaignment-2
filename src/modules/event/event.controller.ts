import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response,next:NextFunction) => {
  try {
      const organizerId = req.user!.id;
    const result = await eventService.createEventIntoDB(req.body,organizerId)
    
    sendResponse(res,{
        statusCode: 201,
        success: true,
        message: "Event created successfully",
        data: result
    });
  } catch (error) {
     next(error)
    
  }
};


const getAllEvents =  async (req: Request, res: Response,next: NextFunction) => {

 
  try {
   
     const result = await eventService.getAllEventsFromDB();

   sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
   next(error);
  }
};


const getSingleEvent = async (req: Request, res: Response,next:NextFunction) => {
      try{
        
      const {id} = req.params;

      const result = await eventService.getSingleEventFromDB(id as string)

            
       if(result.rowCount === 0){
        
      sendResponse(res, {
      statusCode: 404,
      success: false,
      message: "event not found"
    });
   };

      sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result.rows[0],
    });

      }catch (error) {
   next(error)
  }
};


const updateEvent = async (req: Request,res: Response,next:NextFunction) => {
  try {
    const eventId = Number(req.params.id);

    if (Number.isNaN(eventId) || eventId <= 0) {
      throw new Error("Invalid event ID");
    }

    const userId = req.user!.id;
    const result = await eventService.updateEventFromDB(
      eventId,
      req.body,
      userId
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
     next(error)
  }
};


const deleteEvent = async (req: Request, res: Response,next:NextFunction) => {
  try {
    const eventId = Number(req.params.id);
    if (Number.isNaN(eventId) || eventId <= 0) {
      throw new Error("Invalid event ID");
    }

    const userId = req.user!.id;
    await eventService.deleteEventFromDB(eventId, userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
  next(error)
  }
};


export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
}