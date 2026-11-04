import { Bricolage_Grotesque } from "next/font/google";
import { Navbar } from "~/components/navbar";
import "~/components/landing/atlas-landing.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={display.variable}>
      <Navbar />
      {children}
    </div>
  );
}
