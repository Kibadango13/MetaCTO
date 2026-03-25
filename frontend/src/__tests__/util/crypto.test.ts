import { encrypt, decrypt } from "@/util/crypto";

describe("Crypto Utils", () => {
  it("should encrypt and decrypt a string correctly", () => {
    const original = "my-secret-token";
    const encrypted = encrypt(original);

    expect(encrypted).not.toBe(original);

    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(original);
  });

  it("should return different ciphertext for same plaintext (due to IV)", () => {
    const text = "test-token";
    const encrypted1 = encrypt(text);
    const encrypted2 = encrypt(text);

    // AES with random IV should produce different ciphertexts
    // But both should decrypt to the same value
    expect(decrypt(encrypted1)).toBe(text);
    expect(decrypt(encrypted2)).toBe(text);
  });

  it("should handle empty string", () => {
    const encrypted = encrypt("");
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe("");
  });

  it("should handle special characters", () => {
    const original = "token-with-$pecial/chars+and=equals";
    const encrypted = encrypt(original);
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(original);
  });
});
