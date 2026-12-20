export type NavbarUser = {
  id?: string | null;
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export const PUBLIC_LINKS = [
  { label: "Home", href: "/" },
  { label: "All Books", href: "/books" },
];

export const PRIVATE_LINKS = [
  { label: "Add Book", href: "/add-book" },
  { label: "My Books", href: "/my-books" },
  { label: "My Borrows", href: "/my-borrows" },
];

export const getNavLinks = (user: NavbarUser | null) => {
  return user ? [...PUBLIC_LINKS, ...PRIVATE_LINKS] : PUBLIC_LINKS;
};

/**
 * Extract display-only user info from a Better Auth JWT minted by
 * getTokenFromServer / getTokenFromClient. The token payload is the
 * session user, and the token was just minted by our own auth server,
 * so decoding (not verifying) is safe for showing name/email/avatar.
 * Authorization is still enforced by the server/Express, never here.
 */
export const decodeJwtUser = (token?: string | null): NavbarUser | null => {
  if (!token) return null;

  try {
    const payloadSegment = token.split(".")[1];
    if (!payloadSegment) return null;

    const base64 = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json =
      typeof window === "undefined"
        ? Buffer.from(padded, "base64").toString("utf-8")
        : atob(padded);
    const payload = JSON.parse(json) as Record<string, unknown>;

    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return null;
    }

    const name = typeof payload.name === "string" ? payload.name : null;
    const email = typeof payload.email === "string" ? payload.email : null;
    const image =
      typeof payload.image === "string"
        ? payload.image
        : typeof payload.picture === "string"
          ? payload.picture
          : null;
    const id =
      typeof payload.sub === "string"
        ? payload.sub
        : typeof payload.id === "string"
          ? payload.id
          : null;

    if (!id && !email && !name) return null;

    return { id, name, email, image };
  } catch {
    return null;
  }
};
