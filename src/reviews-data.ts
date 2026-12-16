import type { Review } from "./types/review.js";

export const reviews: readonly Review[] = [
  {
    id: "r1",
    itemId: "c2",
    authorName: "Олена",
    rating: 5,
    comment: "Молоко спінене рівно, кава не гірка. Беру середню порцію з собою.",
    createdAt: "2026-03-02",
  },
  {
    id: "r2",
    itemId: "c2",
    authorName: "Марко",
    rating: 4,
    comment: "М'який смак. Велика порція вже занадто молочна, лишаюся на середній.",
    createdAt: "2026-04-18",
  },
  {
    id: "r3",
    itemId: "c3",
    authorName: "Ірина",
    rating: 5,
    comment: "Пінка тримається, еспресо відчувається. Найкращий капучино з меню.",
    createdAt: "2026-03-20",
  },
  {
    id: "r4",
    itemId: "c3",
    authorName: "Тарас",
    rating: 4,
    comment: "Мала порція щільніша. Середня вже м'якша, але все одно смачна.",
    createdAt: "2026-05-11",
  },
  {
    id: "r5",
    itemId: "c5",
    authorName: "Софія",
    rating: 5,
    comment: "Основа хрустка, сир не важкий. Ягідний шар не перебиває ваніль.",
    createdAt: "2026-01-15",
  },
  {
    id: "r6",
    itemId: "c5",
    authorName: "Андрій",
    rating: 3,
    comment: "Подвійний шматок завеликий на одну людину. Звичайний якраз.",
    createdAt: "2026-02-27",
  },
];
