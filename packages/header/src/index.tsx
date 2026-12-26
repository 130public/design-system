import type { ComponentPropsWithoutRef } from "react";

export type HeaderProps = Omit<ComponentPropsWithoutRef<"header">, "children"> & {
  homeUrl?: string;
  linkProps?: Omit<ComponentPropsWithoutRef<"a">, "children" | "href">;
};

export function Header({
  homeUrl = "https://130public.net/",
  linkProps,
  className,
  ...props
}: HeaderProps) {
  return (
    <header {...props} className={["onethirty-header", className].filter(Boolean).join(" ")}>
      <a aria-label="OneThirty Public home" {...linkProps} className={
        ["onethirty-header__wordmark", linkProps?.className].filter(Boolean).join(" ")
      } href={homeUrl}>
        <span>ONETHIRTY</span><span>PUBLIC</span>
      </a>
    </header>
  );
}
