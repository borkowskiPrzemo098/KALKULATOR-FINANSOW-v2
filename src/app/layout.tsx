import type { Metadata, Viewport } from "next";
import ThemeScript from "@/components/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kalkulator Finansów Rodzinnych",
  description:
    "Prywatny budżet domowy — dostęp z każdego urządzenia, logowanie loginem i hasłem, dane tylko dla Ciebie.",
  applicationName: "Kalkulator Finansów",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Kalkulator Finansów" },
};

// width=device-width + brak maximum-scale blokującego pinch-zoom (dostępność),
// ale z tym meta nowoczesne przeglądarki mobilne same znoszą starą 300ms
// zwłokę na tap (czekanie na ewentualny podwójny tap do zoomu) — pierwszy,
// systemowy poziom eliminacji opóźnienia kliknięcia na telefonie.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0e" },
    { media: "(prefers-color-scheme: light)", color: "#f6f2ea" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      {/* min-h-dvh (dynamic viewport height), nie min-h-full/100vh — na
          telefonie pasek przeglądarki chowa się i pokazuje przy scrollu,
          co zmienia widoczną wysokość ekranu. 100vh ignoruje to i liczy od
          "dużego", statycznego viewportu, dlatego dolny pasek nawigacji
          (position: sticky w (app)/layout.tsx) potrafił chować się pod
          paskiem przeglądarki przy scrollowaniu w górę. */}
      <body className="min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
