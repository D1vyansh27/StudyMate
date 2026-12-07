const toHex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

export const makeSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)));

export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  return toHex(await crypto.subtle.digest("SHA-256", data));
}

// Accounts made before hashing existed still have a plain "password" field.
export async function passwordMatches(user, password) {
  if (user.passwordHash) return (await hashPassword(password, user.salt)) === user.passwordHash;
  return user.password === password;
}
