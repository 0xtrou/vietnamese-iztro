"use client";

/** Không còn dùng trực tiếp: tài khoản nằm trong AccountMenu của AppNav. */
import { AccountMenu } from "./nav/AccountMenu";

export function AuthButton() {
  return <AccountMenu canConnect={false} />;
}
