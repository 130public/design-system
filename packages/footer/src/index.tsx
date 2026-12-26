import type { ComponentPropsWithoutRef } from "react";

type LinkProps = Omit<ComponentPropsWithoutRef<"a">, "children" | "href">;

export type FooterProps = Omit<ComponentPropsWithoutRef<"footer">, "children"> & {
  endUrl?: string;
  homeUrl?: string;
  linkProps?: LinkProps;
  creditProps?: LinkProps;
};

export function Footer({
  endUrl = "https://130public.net/the-end/",
  homeUrl = "https://130public.net/",
  linkProps,
  creditProps,
  className,
  ...props
}: FooterProps) {
  return (
    <footer {...props} className={["onethirty-footer", className].filter(Boolean).join(" ")}>
      <a aria-label="The End — OneThirty Public colophon" {...linkProps} className={
        ["onethirty-footer__wordmark", linkProps?.className].filter(Boolean).join(" ")
      } href={endUrl}>
        <span>THE</span><span>END</span>
      </a>
      <a {...creditProps} className={
        ["onethirty-footer__credit", creditProps?.className].filter(Boolean).join(" ")
      } href={homeUrl}>
        130public.net <span aria-hidden="true">↗</span>
      </a>
    </footer>
  );
}
