
import bcrypt from 'bcryptjs';
import type { IUser } from "./auth.interface";
import { pool } from '../../db';
import jwt from 'jsonwebtoken';
import config from '../../config';
import AppError from '../../utils/AppError';




const singUpUserIntoDB = async(payload: IUser)=>{

     const { name, email, password, role } = payload;

    const hashPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      `
    INSERT INTO users (name,email,password,role) VALUES
    ($1,$2,$3,COALESCE($4,'attendee')) RETURNING*`,
      [name, email, hashPassword, role],
    );

    delete result.rows[0].password;
    return result;

};

const loginUserIntoDB = async(payload: {email: string, password: string})=>{

    //check if the user exist 
    //check if the password match
    //check the user status
    //if pass all the generate jwt token
        
    const {email,password} = payload;

    const result = await pool.query(`
        SELECT * FROM users WHERE email=$1
        `,[email]);
    
       if(result.rowCount === 0) {
         throw new AppError(401,"Invalid email or password")
       };

       const user = result.rows[0];

       const matchPassword =await bcrypt.compare(password, user.password);

       
       if(!matchPassword) {
         throw new AppError(401,"Invalid email or password")
       };

      

       const jwtPayload = {
        id: user.id,
        role : user.role

       };

       const accessToken = jwt.sign(jwtPayload,config.jwt_secret,{
        expiresIn: "7d",
       });

      

      

       return {accessToken, user:  {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },};
};

export const authService = {
    singUpUserIntoDB,
    loginUserIntoDB
}