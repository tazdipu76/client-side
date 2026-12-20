export interface ProfileUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

