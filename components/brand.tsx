import Link from "next/link";

export function Brand({
  href = "/",
  word = true,
}: {
  href?: string;
  word?: boolean;
}) {
  return (
    <Link href={href} prefetch={false} aria-label="Buck home" className="brand">
      <svg
        className="brand-mark"
        viewBox="42 56 70 100"
        aria-hidden="true"
        focusable="false"
      >
        <image href="/buck.svg" width="240" height="240" />
      </svg>
      {word ? <span className="brand-word">Buck</span> : null}
    </Link>
  );
}
