import axios from "axios";
import { API_BASE_URL } from "@/util/constants";
import apiNextJs from "@/util/ApiNextjs.utils";
import { AuthTokens, User } from "@/types/global.types";
import { LoginRequest, RegisterRequest } from "./auth-service.types";

export async function serviceRegister(data: RegisterRequest): Promise<User> {
  const response = await axios.post(`${API_BASE_URL}/api/auth/register`, data);
  return response.data;
}

export async function serviceLogin(data: LoginRequest): Promise<AuthTokens> {
  const response = await axios.post(`${API_BASE_URL}/api/auth/login`, data);
  return response.data;
}

export async function serviceGetMe(): Promise<User> {
  const response = await apiNextJs.get("/api/users/me");
  return response.data;
}
