import Image from "next/image";
import Link from "next/link";

export function Brand({ current }: { current?: "home" | "history" }) {
  return (
    <header className="brand">
      <Link href="/" aria-label="언젠가 홈" aria-current={current === "home" ? "page" : undefined}>언젠가</Link>
      {current && (
        <nav className="desktop-nav" aria-label="주 메뉴">
          <Link href="/history" aria-current={current === "history" ? "page" : undefined}>통화 기록</Link>
        </nav>
      )}
    </header>
  );
}

export function SceneArt({ night = false, quiet = false }: { night?: boolean; quiet?: boolean }) {
  return (
    <div className={quiet ? "scene-art scene-art-quiet" : "scene-art"}>
      <Image src={night ? "/night.svg" : "/sunset.svg"} width={342} height={300} alt="" unoptimized />
    </div>
  );
}

export function BottomNav({ current }: { current: "home" | "history" }) {
  return (
    <nav className="bottom-nav" aria-label="주 메뉴">
      <Link href="/" aria-current={current === "home" ? "page" : undefined}>⌂ <span>홈</span></Link>
      <Link href="/history" aria-current={current === "history" ? "page" : undefined}>◷ <span>기록</span></Link>
    </nav>
  );
}

// 시안에 맞춘 장식용 파형입니다. 마이크 음량을 측정하지 않습니다.
const bars = [12, 20, 28, 16, 34, 24, 40, 26, 48, 34, 58, 42, 64, 42, 58, 34, 48, 26, 40, 24, 34, 16, 28, 20, 12];

export function Wave({ active = false }: { active?: boolean }) {
  return (
    <div className={active ? "wave wave-active" : "wave"} aria-hidden="true">
      {bars.map((height, i) => <span key={i} style={{ height, animationDelay: `${i * -55}ms` }} />)}
    </div>
  );
}
