import express from "express";
import type { Request, Response, NextFunction } from "express";
import usersRouter from "./routes/users.routes.ts";
import postsRouter from "./routes/posts.routes.ts";
import commentsRouter from "./routes/comments.routes.ts";

const app = express();

app.use(express.json());

app.use("/users", usersRouter);
app.use("/posts", postsRouter);
app.use("/comments", commentsRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

const port = process.env.PORT ? Number(process.env.PORT) : 3001;

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
