import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="min-h-screen w-full">
      <div className="text-center space-y-4">
        <header className="max-w-7xl mx-auto flex justify-between items-center p-6 gap-4 h-16">
          <h1 className="text-xl font-bold">Weavy AI</h1>
          <div className="flex items-center gap-4">
            <SignedOut>
              <SignInButton />
              <SignUpButton>
                <button className="bg-yellow-100/70 text-black rounded-full font-medium text-sm sm:text-base py-1 px-4 sm:px-5 cursor-pointer">
                  Sign Up
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </div>
        </header>
        {/* <p className="text-muted-foreground">LLM Workflow Builder</p> */}
        <div className="min-h-[80vh] w-full flex items-center justify-center">
        <Link href="/workflow">
          <Button size="lg" className="bg-yellow-100/80 text-black">Open Workflow </Button>
        </Link></div>
      </div>
    </div>
  );
}
