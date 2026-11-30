import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import type { Role } from "../types/index.js";
import config from "../config/index.js";
import { pool } from "../db";




const auth = (...roles: Role[])=>{

   return async(req: Request,res: Response,next: NextFunction)=>{
    
    
   try{
  
   
    const authHeader = req.headers.authorization;
    if(!authHeader){
      return  res.status(401).json({
      success: false,
      message: "Unauthorized: Token is required",
      
    });
    };


    const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : authHeader.trim();

      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Invalid token format",
        });
      };

      let decode : JwtPayload

    try {
        decode = jwt.verify(token as string, config.jwt_secret) as JwtPayload;
      } catch {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Invalid or expired token",
        });
      }

    const user = await pool.query(`
        SELECT id, role FROM users WHERE id=$1
        `,[decode.id]);

       if(user.rowCount === 0){
        return res.status(404).json({
         success: false,
         message: "User not found!!",
      
    });
};

   const currentUser = user.rows[0];

 


  if(roles.length && !roles.includes(currentUser.role)){
    
        return res.status(403).json({
         success: false,
         message: "Forbidden: Insufficient permissions",
       });
  };

   req.user = {
        id: currentUser.id,
        role: currentUser.role,
      };

    next(); 
   } catch (error){
    next(error)
   }

};



}
export default auth;