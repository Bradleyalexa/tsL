import { Request } from "express";
import { user } from "@prisma/client";

export interface UserRequest extends Request {
    user?: user;
}