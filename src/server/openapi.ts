import { OpenAPIRegistry, OpenApiGeneratorV31 } from "@asteasolutions/zod-to-openapi";
import { CheckRequestSchema, CheckResponseSchema, ErrorResponseSchema, HealthResponseSchema } from "./schemas";

/** OpenAPI 3.1 document generated from the same zod schemas the routes validate with. */
export function buildOpenApiDocument(): ReturnType<OpenApiGeneratorV31["generateDocument"]> {
  const registry = new OpenAPIRegistry();
  registry.registerComponent("securitySchemes", "bearerAuth", { type: "http", scheme: "bearer" });

  const errors = {
    400: { description: "Invalid input", content: { "application/json": { schema: ErrorResponseSchema } } },
    401: { description: "Missing or invalid API key", content: { "application/json": { schema: ErrorResponseSchema } } },
    429: { description: "Rate limit exceeded", content: { "application/json": { schema: ErrorResponseSchema } } },
    501: { description: "Audio sent but no speech key is configured", content: { "application/json": { schema: ErrorResponseSchema } } },
  };

  registry.registerPath({
    method: "post",
    path: "/api/v1/check",
    summary: "Check a suspicious call",
    description:
      "Send what the caller said as JSON `text`, or a recording as multipart `audio` (wav/webm/ogg, up to 2 MB and 60 s). Returns the scam category, risk, red flags and advice in the chosen language.",
    security: [{ bearerAuth: [] }, {}],
    request: { body: { required: true, content: { "application/json": { schema: CheckRequestSchema } } } },
    responses: { 200: { description: "Verdict", content: { "application/json": { schema: CheckResponseSchema } } }, ...errors },
  });

  registry.registerPath({
    method: "get",
    path: "/api/v1/health",
    summary: "Health and configured providers",
    responses: { 200: { description: "Service is up", content: { "application/json": { schema: HealthResponseSchema } } } },
  });

  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: "3.1.0",
    info: { title: "Hoshiyar API", version: "1.0.0", description: "Scam-call detection in Hindi, English, Marathi, Tamil and Bengali." },
    servers: [{ url: "/" }],
  });
}
