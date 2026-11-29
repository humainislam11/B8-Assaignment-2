import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";



const singUpUser = async (req: Request, res: Response) => {
  try {
      
    const result = await authService.singUpUserIntoDB(req.body)
    
    sendResponse(res,{
      statusCode:  201,
      success:true,
      message: "User registered successfully",
      data: result.rows[0]
    });
  } catch (error: any) {
    sendResponse(res,{
      statusCode: 409,
      success: false,
      message: error?.massage,
      error: error
    });
  }
};


const loginUser = async(req: Request, res: Response)=>{

    try{
        const result = await authService.loginUserIntoDB(req.body);

       sendResponse(res,{
      statusCode:200,
      success: true,
      message: "user login successfully",
      data: result
    });

    } catch (error: any) {
    sendResponse(res,{
      statusCode:401,
      success: false,
      message: error?.message,
      error: error
    })
  }

};

export const authController = {
      singUpUser,
      loginUser
}