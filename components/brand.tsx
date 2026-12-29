import Link from "next/link";
import Image from "next/image";

export function Brand({
  href = "/",
  word = true,
}: {
  href?: string;
  word?: boolean;
}) {
  return (
    <Link href={href} prefetch={false} aria-label="Buck home" className="brand">
      <Image
        src="/buck.svg"
        alt=""
        width={24}
        height={24}
        className="brand-mark"
        priority
      />
      {word ? <span className="brand-word">Buck</span> : null}
    </Link>
  );
}
