import "./globals.css";

export const metadata = {
  title: "CompetencyPro — Dashboard",
  description: "Role → Competency Profile Tool (MVP)"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}

