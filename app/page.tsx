import { LogoWithText } from "@/components/Logo";
import { QRCodeGenerator } from "@/components/QRGenerator";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <main className="min-h-screen w-full max-w-4xl py-6 sm:py-16 px-4 sm:px-16 space-y-6 sm:space-y-12 bg-white dark:bg-black">
        <LogoWithText text="QR Code Generator" />
        <QRCodeGenerator />
      </main>
    </div>
  );
}
