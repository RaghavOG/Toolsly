import Image from "next/image";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  size?: number;
  className?: string;
  imageClassName?: string;
  withName?: boolean;
  nameClassName?: string;
};

export function BrandLogo({
  size = 28,
  className,
  imageClassName,
  withName = false,
  nameClassName,
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src={siteConfig.icon}
        alt={`${siteConfig.name} logo`}
        width={size}
        height={size}
        className={cn("shrink-0 rounded-lg", imageClassName)}
        priority
      />
      {withName ? (
        <span
          className={cn(
            "font-heading text-[0.95rem] font-semibold tracking-tight text-foreground",
            nameClassName,
          )}
        >
          {siteConfig.name}
        </span>
      ) : null}
    </span>
  );
}
