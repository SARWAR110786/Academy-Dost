import { Door } from "../door";
import { OwnerStartForm } from "../forms";

export const metadata = { title: "Make your owner login | Academy Dost", robots: { index: false, follow: false } };

export default function Page() {
  return <Door title="Make your owner login" text="Choose your own email and password. This link works once."><OwnerStartForm /></Door>;
}
