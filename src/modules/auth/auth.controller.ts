import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";



const singUpUser = async (req: Request, res: Response,next:NextFunction) => {
  try {
      
    const result = await authService.singUpUserIntoDB(req.body)
    
    sendResponse(res,{
      statusCode:  201,
      success:true,
      message: "User registered successfully",
      data: result.rows[0]
    });
  } catch (error) {
    next(error)
  }
};


const loginUser = async(req: Request, res: Response,next:NextFunction)=>{

    try{
        const result = await authService.loginUserIntoDB(req.body);

       sendResponse(res,{
      statusCode:200,
      success: true,
      message: "user login successfully",
      data: result
    });

    } catch (error) {
   next(error)
  }

};

export const authController = {
      singUpUser,
      loginUser
}