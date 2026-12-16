import Link from "next/link";
import CallLink from "./call/CallLink";
import { BottomNav, Brand, SceneArt } from "./ui/PhoneUI";

export default function HomePage() {
  return (
    <main className="scene scene-paper">
      <div className="content phone-flow">
        <Brand current="home" />
        <SceneArt />
        <div className="copy">
          <h1>언젠가,<br />이 목소리가 누군가에게 닿기를.</h1>
          <p>누구에게 닿을지 모르는 전화를 남기고,<br />어느 날 도착한 목소리를 들어보세요.</p>
        </div>
        <div className="actions inset-actions">
          <CallLink />
          <Link className="action action-secondary" href="/receive">도착한 전화 받기</Link>
        </div>
        <BottomNav current="home" />
      </div>
    </main>
  );
}
