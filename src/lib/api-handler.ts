import { NextRequest } from "next/server";
import { NotFoundError, ValidationError } from "./errors";

type Handler = (
  request: NextRequest,
  context?: unknown
) => Promise<Response>;

export function apiHandler(handler: Handler): Handler {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof ValidationError) {
        return Response.json({ error: error.message }, { status: 400 });
      }
      if (error instanceof NotFoundError) {
        return Response.json({ error: error.message }, { status: 404 });
      }
      return Response.json({ error: "Internal server error" }, { status: 500 });
    }
  };
}
