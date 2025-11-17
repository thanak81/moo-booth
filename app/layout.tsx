import { Pacifico, Poppins } from "next/font/google";
import "./globals.css"; // Make sure Tailwind is imported here

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pacifico",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-poppins",
});

export const metadata = {
  title: "Moo Coffee x Moo Booth",
  description: "Capture your cozy coffee moments ☕📸",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${pacifico.variable} ${poppins.variable}`}>
      <body className="font-poppins bg-gradient-to-b from-[#FAF3E0] to-[#F5E6C5]">
        {children}
      </body>
    </html>
  );
}
