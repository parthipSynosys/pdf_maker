import { Star } from "lucide-react";
import Card from "@/views/common/Card";
import StatusBadge from "@/views/common/StatusBadge";
import { Product } from "@/models/types";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Card className="flex flex-col transition-transform hover:-translate-y-1">
      <div className="mb-4 flex h-32 items-center justify-center rounded-xl bg-surface text-6xl">
        {product.image}
      </div>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-ink-900">{product.name}</p>
          <p className="text-xs text-ink-300">{product.category}</p>
        </div>
        <StatusBadge status={product.status} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-lg font-bold text-primary-600">${product.price.toFixed(2)}</p>
        <div className="flex items-center gap-1 text-xs font-medium text-amber-500">
          <Star size={14} fill="currentColor" /> {product.rating}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-ink-300">
        <span>Stock: {product.stock}</span>
        <span>Sold: {product.sold}</span>
      </div>
    </Card>
  );
}
