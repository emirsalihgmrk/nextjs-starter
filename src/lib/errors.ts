// Thrown for expected failures whose message is safe to show the user
// ("Note not found."). runAction() surfaces its message; any other error is
// treated as an internal failure and hidden behind a generic message.
export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AppError";
  }
}
