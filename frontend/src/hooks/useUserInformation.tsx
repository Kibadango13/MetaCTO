"use client";

import { useEffect } from "react";
import { getCookie } from "cookies-next";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { clearUser } from "@/redux/features/UserSlice";
import { COOKIE_ACCESS_TOKEN } from "@/util/constants";
import { useCurrentUser } from "@/services/PublicRestService/auth-service.hooks";

export function useUserInformation() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.user);
  const token = getCookie(COOKIE_ACCESS_TOKEN);

  const { isLoading, isError } = useCurrentUser();

  useEffect(() => {
    if (isError || !token) {
      dispatch(clearUser());
    }
  }, [isError, token, dispatch]);

  return {
    user,
    isAuthenticated,
    isLoading,
  };
}
