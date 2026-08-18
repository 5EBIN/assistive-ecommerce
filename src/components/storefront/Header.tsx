import Link from "next/link";
import { LogoutButton } from "./LogoutButton";
import { SearchBox } from "./SearchBox";

type HeaderUser = { name: string | null; email: string } | null;

export function Header({
  user,
  cartCount,
  isAdmin,
  storeName,
}: {
  user: HeaderUser;
  cartCount: number;
  isAdmin: boolean;
  storeName: string;
}) {
  return (
    <header className="bg-blue text-white sticky top-0 z-50">
      <div className="max-w-[1440px] min-[1600px]:max-w-[1520px] mx-auto px-6 h-16 flex items-center gap-4">
        <Link href="/" className="text-2xl font-extrabold flex items-center gap-2 whitespace-nowrap">
          <span className="bg-white text-blue rounded w-7 h-7 grid place-items-center text-base">⚡</span>
          {storeName}
        </Link>
        <SearchBox />
        <div className="flex items-center gap-5 ml-auto whitespace-nowrap text-sm">
          {user ? (
            <div className="flex items-center gap-3">
              {isAdmin && (
                <Link href="/admin/dashboard" className="hover:underline">
                  Admin
                </Link>
              )}
              <span>{user.name ?? user.email}</span>
              <LogoutButton />
            </div>
          ) : (
            <Link href="/login" className="hover:underline">
              Login
            </Link>
          )}
          <Link href="/cart" className="bg-blue-dark px-4 py-2 rounded-lg font-semibold flex items-center gap-2">
            Cart
            {cartCount > 0 && (
              <span className="bg-accent-amber text-[#3a2c00] rounded-full w-5 h-5 grid place-items-center text-xs font-bold">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
