import { parseError } from "evlog";

function isErrorStatus(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 400 && value <= 599;
}

export function serverFnErrorStatus(error: Error, currentStatus: number) {
  if (isErrorStatus(currentStatus)) return currentStatus;

  // Better Auth uses symbolic status names and puts the HTTP number in statusCode.
  if ("statusCode" in error && isErrorStatus(error.statusCode)) return error.statusCode;

  const { status } = parseError(error);
  return isErrorStatus(status) ? status : 500;
}
