import './globals.css';
import './portal.css';

export const metadata = {
  title: 'FORMA Construction Group',
  description: 'Heavy construction, structural steel, concrete cores, civil works, and project dispatch workspace.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
