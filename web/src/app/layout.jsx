import ClientLayout from "@/components/ClientLayout";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="font-inter">
      <body className="antialiased bg-[#F9FAFB] text-gray-900">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
