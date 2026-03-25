import CryptoJS from "crypto-js";
import { CRYPTO_SECRET_KEY } from "./constants";

export function encrypt(text: string): string {
  return CryptoJS.AES.encrypt(text, CRYPTO_SECRET_KEY).toString();
}

export function decrypt(cipherText: string): string {
  const bytes = CryptoJS.AES.decrypt(cipherText, CRYPTO_SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
}
