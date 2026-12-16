import Link from "next/link";
import ConnectionProgress from "./ConnectionProgress";
import { Brand, SceneArt } from "../ui/PhoneUI";

export default function CallPage() {
  return (
    <main className="scene scene-paper">
      <div className="content phone-flow">
        <Brand />
        <SceneArt quiet />
        <div className="copy">
          <h1>누군가에게<br />연결하는 중…</h1>
          <p>지금 이 순간에도, 어딘가의 누군가는<br />당신의 목소리를 기다리고 있어요.</p>
        </div>
        <div className="actions inset-actions">
          <ConnectionProgress />
          <Link className="quiet-link" href="/" replace>연결 취소</Link>
        </div>
      </div>
    </main>
  );
}
