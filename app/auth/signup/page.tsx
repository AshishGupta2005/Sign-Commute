import type { Metadata } from "next";
import { SignupClient } from "./SignupClient";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create your SignCommute account",
};

export default function SignupPage() {
  return <SignupClient />;
}
