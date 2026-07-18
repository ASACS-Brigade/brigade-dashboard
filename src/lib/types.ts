export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  active?: boolean;
};

export type AuthResponse = {
  user: AdminUser;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
};

export type ArticleCategory = {
  id: string;
  name: string;
  slug: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  deck?: string | null;
  content: string;
  readTime?: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  publishedAt?: string | null;
  createdAt: string;
  coverImageUrl?: string | null;
  category?: ArticleCategory | null;
};

export type EventItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  content?: string | null;
  startsAt: string;
  time?: string | null;
  location: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  coverImageUrl?: string | null;
  galleryImageUrls?: string[];
};

export type GalleryCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  coverImageUrl?: string | null;
  albums?: GalleryAlbum[];
};

export type GalleryAlbum = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  year?: number | null;
  coverImageUrl?: string | null;
  featured: boolean;
  category?: GalleryCategory;
  _count?: {
    images: number;
  };
  images?: GalleryImage[];
};

export type GalleryImage = {
  id: string;
  url: string;
  alt?: string | null;
  caption?: string | null;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: "NEW" | "READ" | "REPLIED" | "ARCHIVED";
  createdAt: string;
};

export type Registration = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  age?: number | null;
  status: "NEW" | "REVIEWING" | "APPROVED" | "REJECTED" | "ARCHIVED";
  createdAt: string;
};


export type SiteSetting = {
  id: string;
  key: string;
  value: string;
  public: boolean;
  createdAt: string;
  updatedAt: string;
};
