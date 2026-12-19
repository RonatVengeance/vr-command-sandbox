import { LegalPage } from "../LegalPage";
import { privacy } from "@/lib/legal";
export const metadata = { title: "Privacy Policy" };
export default function Page() { return <LegalPage html={privacy} />; }
