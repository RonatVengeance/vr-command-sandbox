import { LegalPage } from "../LegalPage";
import { deleteAccount } from "@/lib/legal";
export const metadata = { title: "Delete your account" };
export default function Page() { return <LegalPage html={deleteAccount} />; }
