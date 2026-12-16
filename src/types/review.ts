export interface Review {
  readonly id: string;
  itemId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}
