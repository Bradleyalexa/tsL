import {CreateUserRequest, UserResponse, toUserResponse, LoginRequest, UpdateUserRequest} from "../model/user-model";
import {UserValidation} from "../validation/user-validation";
import {Validation} from "../validation/validation";
import {prismaClient} from "../application/database";
import {ResponseError} from "../error/response-error";
import bcrypt from 'bcrypt';
import {v4 as uuid} from 'uuid';
import jwt from "jsonwebtoken";
import { user } from "@prisma/client";
import dotenv from "dotenv";
dotenv.config();

export class UserService {
    static async register(request: CreateUserRequest): Promise<UserResponse> {
        const registerRequest = Validation.validate(UserValidation.REGISTER, request);

        const totalUserWithSameUsername = await prismaClient.user.count({
            where: {
                username: registerRequest.username
            }
        });

        if(totalUserWithSameUsername != 0) {
            throw new ResponseError(400, "Username already exists");
        }

        registerRequest.password = await bcrypt.hash(registerRequest.password, 10);

        const user = await prismaClient.user.create({data: registerRequest});

        return toUserResponse(user);
    }

    static async login(request: LoginRequest): Promise<UserResponse>{
        const loginRequest = Validation.validate(UserValidation.LOGIN, request);  
        let user = await prismaClient.user.findUnique({
            where: {
                username: loginRequest.username
            }
        });
        if(!user) {
            throw new ResponseError(401, "Invalid username or password");
        }
        const isPasswordValid = await bcrypt.compare(loginRequest.password, user.password);
        if(!isPasswordValid) {
            throw new ResponseError(400, "Invalid username or password");
        }

        //user = await prismaClient.user.update({where: {username: loginRequest.username}, 
        //data:{ token: uuid() }});

        // Sign a JWT and store it in DB (so we can revoke if needed)
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET is not defined in environment');
        }

        // Sign a stateless JWT (we will not store it in DB)
        const payload = { username: user.username, sub: user.username };
        const token = jwt.sign(payload, secret, { expiresIn: '7d' });

        //user = await prismaClient.user.update({
          //  where: { username: loginRequest.username },
            //data: { token }
        //});

        const response = toUserResponse(user);
        response.token = token;
        return response;
        
        
        
    }

    static async getUser(user: user): Promise<UserResponse> {
        return toUserResponse(user);
    }

    static async updateUser(user: user, request: UpdateUserRequest): Promise<UserResponse> {
        const updateRequest = Validation.validate(UserValidation.UPDATE, request);  
        if (updateRequest.name) {
            user.name = updateRequest.name;
        }
        
        if (updateRequest.password) {
            user.password = await bcrypt.hash(updateRequest.password, 10);
        }

        const updatedUser = await prismaClient.user.update({
            where: { username: user.username },
            data: user
        });
        
        return toUserResponse(updatedUser);
                
    }
}