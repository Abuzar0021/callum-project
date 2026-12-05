import Image from "next/image";
import { provisionalBrand } from "@/lib/brand";

export function BrandMark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={provisionalBrand.markSrc}
      alt=""
      width={size}
      height={size}
      className={className}
      unoptimized
      aria-hidden
    />
  );
}

export function BrandLockup({
  height = 28,
  className,
}: {
  height?: number;
  className?: string;
}) {
  const width = Math.round((390 / 66) * height);
  return (
    <Image
      src={provisionalBrand.lockupDarkSrc}
      alt={`${provisionalBrand.workingName} (provisional)`}
      width={width}
      height={height}
      className={className}
      unoptimized
      priority
    />
  );
}
