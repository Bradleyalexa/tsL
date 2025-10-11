import { ZodType } from "zod";

export class Validation {

    // Accept a Zod schema that parses to T and an unknown input to validate.
    static validate<T>(schema: ZodType<T>, data: unknown): T {
        return schema.parse(data);
    }

}