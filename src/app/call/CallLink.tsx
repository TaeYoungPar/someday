"use client";

import Link from "next/link";
import { playRingback } from "./ringback";

export default function CallLink() {
  return (
    <Link className="action action-primary" href="/call" onNavigate={() => playRingback(true)}>
      전화 걸기
    </Link>
  );
}
