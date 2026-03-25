import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { setCookie, deleteCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

import { useAppDispatch } from "@/redux/store";
import { clearUser, setUser } from "@/redux/features/UserSlice";
import { COOKIE_ACCESS_TOKEN, COOKIE_REFRESH_TOKEN } from "@/util/constants";
import { encrypt } from "@/util/crypto";
import { getFirstErrorMessage, getErrorMessages } from "@/types/BaseResponse";
import { serviceGetMe, serviceLogin, serviceRegister } from "./auth-service";
import { LoginRequest, RegisterRequest } from "./auth-service.types";

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterRequest) => serviceRegister(data),
    onSuccess: () => {
      toast.success("Account created successfully! Please log in.");
      router.push("/auth/login");
    },
    onError: (error) => {
      const messages = getErrorMessages(error);
      // Show each field error as a separate toast so user sees all issues
      messages.forEach((msg) => toast.error(msg));
    },
  });
}

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => serviceLogin(data),
    onSuccess: async (tokens) => {
      setCookie(COOKIE_ACCESS_TOKEN, encrypt(tokens.access_token), { maxAge: 30 * 60 });
      setCookie(COOKIE_REFRESH_TOKEN, encrypt(tokens.refresh_token), {
        maxAge: 7 * 24 * 60 * 60,
      });

      await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      const user = queryClient.getQueryData<{ username: string }>(["currentUser"]);

      toast.success(`Welcome back${user ? `, ${user.username}` : ""}!`);
      router.push("/features");
    },
    onError: (error) => {
      toast.error(getFirstErrorMessage(error));
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return () => {
    deleteCookie(COOKIE_ACCESS_TOKEN);
    deleteCookie(COOKIE_REFRESH_TOKEN);
    dispatch(clearUser());
    queryClient.clear();
    router.push("/auth/login");
    toast.info("Logged out successfully.");
  };
}

export function useCurrentUser() {
  const dispatch = useAppDispatch();

  return useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const user = await serviceGetMe();
      dispatch(setUser(user));
      return user;
    },
    retry: false,
  });
}
