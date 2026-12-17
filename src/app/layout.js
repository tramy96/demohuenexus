import "./globals.css";

export const metadata = {
  title: "Huế Film Location Bank",
  description: "Gợi ý bối cảnh quay phim tại di sản Huế bằng AI · đội HUE NEXUS",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4B2E83",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
