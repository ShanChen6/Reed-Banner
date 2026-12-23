"use client";

import { Skeleton } from "@/components/game-ui";
import { cn } from "@/lib/cn";
import { skeletonCount, useListShape, viewSize } from "@/lib/listMemory";

/**
 * Lưới thẻ của khung chờ: vẽ đúng số thẻ, số cột, chiều cao của danh sách `name` lần trước (listMemory). Chưa nhớ thì `n`
 * thẻ theo lớp lưới `className`, trùng với lưới thật của màn.
 */
export function ListSkeleton({ name, n, className, itemClassName }: { name: string; n: number; className: string; itemClassName: string }) {
  const shape = useListShape(name);
  const same = shape !== null && shape.view === viewSize();
  const count = skeletonCount(shape, shape ? viewSize() : "", n);
  return (
    <div className={cn("grid gap-2", className)} style={same ? { gridTemplateColumns: `repeat(${shape.cols}, minmax(0, 1fr))` } : undefined}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={same ? undefined : itemClassName} style={same ? { height: shape.height } : undefined} />
      ))}
    </div>
  );
}
