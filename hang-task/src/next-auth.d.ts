import { DefaultSession } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";
import { UserBaseSchemaInfer } from "./validations/user";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      info?: UserBaseSchemaInfer;
      access_token?: string;
    } & DefaultSession["user"];
  }

  interface User {
    info?: UserBaseSchemaInfer;
    access_token?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    info?: UserBaseSchemaInfer;
    access_token?: string;
  }
}
