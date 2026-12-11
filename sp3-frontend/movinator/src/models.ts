export interface Session {
  token: string;
  userId: string;
  username: string;
  expiresAt: Date;
}