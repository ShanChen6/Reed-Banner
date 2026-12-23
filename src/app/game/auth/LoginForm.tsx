"use client";

// Form trình danh. Sai mật lệnh thì báo lỗi tại chỗ, không tải lại trang (Shan 23/12/2026): trước đây trang tải lại nên trình
// duyệt tự điền lại mật lệnh đã lưu vào ô vừa gõ sai, trông như game tự lấy mật khẩu cũ. Không có JavaScript thì form vẫn gửi
// thẳng tới server và lỗi quay về qua tham số `error`.

import { useRef, useState, type FormEvent } from "react";
import { Alert, Button, FormField, Input } from "@/components/ui";
import type { PasswordError } from "@/server/password";
import { ReturnToInput } from "../SceneContext";
import { OnArrival } from "./AuthLinks";

export function LoginForm({ username, error, messages }: { username: string; error: PasswordError | null; messages: Readonly<Record<PasswordError, string>> }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const password = useRef<HTMLInputElement>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setProblem(null);
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { accept: "application/json" } });
      const body = (await res.json()) as { to?: string; error?: PasswordError };
      if (body.to) {
        // Tải cả trang để đọc cookie mới.
        window.location.assign(body.to);
        return;
      }
      setProblem(messages[body.error ?? "wrong"]);
      if (password.current) {
        password.current.value = "";
        password.current.focus();
      }
    } catch {
      setProblem("Chưa tới được cổng trại. Xin xem lại mạng rồi thử lần nữa.");
    }
    setBusy(false);
  };

  return (
    <form action="/api/auth/password/login" method="post" onSubmit={(e) => void submit(e)} className="flex flex-col gap-3">
      {problem ? (
        <Alert role="alert" className="text-sm">{problem}</Alert>
      ) : (
        error && (
          <OnArrival>
            <Alert role="alert" className="text-sm">{messages[error]}</Alert>
          </OnArrival>
        )
      )}
      <ReturnToInput />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-x-4">
      <FormField label="Danh hiệu (tên đăng nhập)">
        <Input name="username" defaultValue={username} autoComplete="username" required autoCapitalize="none" />
      </FormField>
      <FormField label="Mật lệnh (mật khẩu)">
        <Input ref={password} name="password" type="password" autoComplete="current-password" required />
      </FormField>
      </div>
      <Button type="submit" disabled={busy} aria-busy={busy}>
        Vào trại
      </Button>
    </form>
  );
}
