
export interface CarVariant {
  name: string;
  price: number;
}

export interface CarModel {
  name: string;
  imageUrls: string[];
  variants: CarVariant[];
  description: string;
}

export interface Testimonial {
  customerName: string;
  carUnit: string;
  imageUrl: string;
}

export interface Article {
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  sourceUrl: string;
}