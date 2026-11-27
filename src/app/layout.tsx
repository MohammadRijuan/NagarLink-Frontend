import type { Metadata } from "next";
import { DM_Sans, Newsreader, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/app-providers";

const uiFont = DM_Sans({
  variable: "--font-ui-loaded",
  subsets: ["latin"],
  display: "swap",
});

const displayFont = Newsreader({
  variable: "--font-display-loaded",
  subsets: ["latin"],
  display: "swap",
});

const banglaFont = Noto_Sans_Bengali({
  variable: "--font-bangla-loaded",
  subsets: ["bengali"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NagarLink | Civic services, connected",
  description: "A clearer way to connect with public services.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${uiFont.variable} ${displayFont.variable} ${banglaFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
