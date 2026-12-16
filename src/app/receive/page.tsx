import Link from "next/link";
import { Brand, SceneArt } from "../ui/PhoneUI";

export default function ReceivePage() {
  return (
    <main className="scene scene-night">
      <div className="content phone-flow">
        <Brand />
        <SceneArt night />
        <div className="copy">
          <h1>도착한 전화를<br />기다리고 있어요.</h1>
          <p>아직 이곳에서 받을 수 있는 전화가 없어요.</p>
        </div>
        <div className="actions inset-actions">
          <Link className="action action-secondary" href="/">홈으로 돌아가기</Link>
        </div>
      </div>
    </main>
  );
}
