"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Card from "@/views/common/Card";
import { FeaturedProduct } from "@/models/types";

export default function FeaturedProductWidget({ items }: { items: FeaturedProduct[] }) {
  const [index, setIndex] = useState(0);
  const item = items[index];

  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold text-ink-900">Featured Product</h3>
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-500 hover:bg-primary-50 hover:text-primary-600"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-primary-50 text-5xl">
          {item.image}
        </div>
        <button
          onClick={() => setIndex((i) => (i + 1) % items.length)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-500 hover:bg-primary-50 hover:text-primary-600"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="mt-4 text-center">
        <p className="font-semibold text-ink-900">{item.name}</p>
        <p className="mt-1 font-bold text-primary-500">${item.price}</p>
      </div>
    </Card>
  );
}
