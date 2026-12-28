"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentPropsWithoutRef } from "react";

type Props = ComponentPropsWithoutRef<"a"> & { href: string };

export function NavigationLink({ href, ...props }: Props) {
  const path = usePathname();
  // Native jumps fire hashchange for the form and scroll again on a repeat click.
  if (path === "/" && href === "/#contact") {
    return <a href="#contact" {...props} />;
  }
  return <Link href={href} {...props} />;
}
