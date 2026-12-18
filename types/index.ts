export interface User {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface Author {
  id: number;
  displayName: string;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
}

export interface Comment {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
}

export interface UserRow {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
}

export interface PostRow {
  id: number;
  title: string;
  body: string;
  author_id: number;
  author_display_name: string;
  comments_count: string;
  created_at: Date;
}

export interface CommentRow {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  author_display_name: string;
  created_at: Date;
}

export interface CreateUserInput {
  email: string;
  displayName: string;
}

export interface UpdateUserInput {
  email?: string;
  displayName?: string;
}

export interface CreatePostInput {
  title: string;
  body: string;
  authorId: number;
}

export interface UpdatePostInput {
  title?: string;
  body?: string;
}

export interface CreateCommentInput {
  body: string;
  authorId: number;
}

export interface UpdateCommentInput {
  body: string;
}

export interface PostFilters {
  authorId?: number;
  q?: string;
  sort: "new" | "old" | "title";
  limit: number;
  page: number;
}
