import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { ContentProvider } from "@/context/ContentContext";

export const metadata: Metadata = {
  title: "Pet Rock",
  description: "Adopt, dress, and care for your very own pet rock!",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-stone-950 text-stone-100 min-h-screen">
        <ContentProvider>
          <Nav />
          <main className="pt-14 pb-20 min-h-screen max-w-lg mx-auto px-4">
            {children}
          </main>
        </ContentProvider>
      </body>
    </html>
  );
}
