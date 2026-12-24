import { Door } from "../door";
import { OwnerLoginForm } from "../forms";

export const metadata = { title: "Owner sign in | Academy Dost", robots: { index: false, follow: false } };

export default function Page() {
  return <Door title="Owner sign in" text="Only for the person who runs Academy Dost."><OwnerLoginForm /></Door>;
}
