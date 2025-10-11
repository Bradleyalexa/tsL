import { Request, Response, NextFunction } from "express";
import { prismaClient } from "../application/database";
import { UserRequest } from "../type/user-request";
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
dotenv.config();

export const authMiddleware = async (req: UserRequest, res: Response, next: NextFunction) => {
    //const token = req.get('X-API-TOKEN')
    const authHeader = req.get('Authorization') || req.get('X-API-TOKEN');
    let token: string | undefined = undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
    } else if (authHeader && !authHeader.startsWith('Bearer ')) {
        token = authHeader;
    }

    if (!token) {
        return res.status(401).json({ errors: "Unauthorized" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.error('JWT_SECRET is not defined');
        return res.status(500).json({ errors: 'Server misconfiguration' });
    }

    try {
        const decoded = jwt.verify(token, secret) as { username?: string; sub?: string } | string;
        const payload = typeof decoded === 'string' ? undefined : decoded;

        const username = payload?.username || payload?.sub;
        if (!username) {
            return res.status(401).json({ errors: 'Unauthorized' });
        }

        const user = await prismaClient.user.findUnique({ where: { username } });
        if (!user) {
            return res.status(401).json({ errors: 'Unauthorized' });
        }

        req.user = user;
        next();
    } catch (err) {
        console.warn('auth error', err);
        return res.status(401).json({ errors: 'Unauthorized' });
    }
};

