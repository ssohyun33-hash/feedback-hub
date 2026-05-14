export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  description: string;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  createdBy: string;
}

export interface Review {
  id: string;
  restaurantId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  adminComment?: string;
  photos: string[];
  createdAt: any; // Firestore Timestamp
}
