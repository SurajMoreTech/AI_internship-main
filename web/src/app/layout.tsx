import type { Metadata } from "next";
import "./globals.css";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Meeting Intelligence — clear notes from every conversation",
  description:
    "Record or upload a meeting, review its transcript, and turn decisions and next steps into organized notes.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}" }} />
        <ThemeToggle />
        {children}
      </body>
    </html>
  );
}
