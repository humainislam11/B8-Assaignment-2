import bcrypt from "bcryptjs";
import type { IUser } from "./auth.interface";
import { pool } from "../../db";
import jwt from "jsonwebtoken";
import config from "../../config";
import AppError from "../../utils/AppError";

const singUpUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
    RETURNING id, name, email, role, created_at
    `,
    [name, email.toLowerCase().trim(), hashPassword, role]
  );

  return result.rows[0];
};

const loginUserIntoDB = async (payload: { email: string; password: string }) => {
  const { email, password } = payload;

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const result = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email.toLowerCase().trim()]
  );

  if (result.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = result.rows[0]!;

  const matchPassword = await bcrypt.compare(password, user.password);

  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "7d",
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  singUpUserIntoDB,
  loginUserIntoDB,
};