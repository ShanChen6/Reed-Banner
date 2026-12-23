import { Alert, buttonVariants } from "@/components/ui";
import { ModeScreen, OptionRow, OrnateFrame, SectionTitle } from "@/components/game-ui";
// Các phân cảnh tài khoản, dựng ở server từ cookie rồi truyền vào màn chơi: LOGIN (Google, GitHub, tên đăng
// nhập + mật khẩu, hoặc chơi tiếp với tư cách khách), REGISTER (tài khoản mới giữ trận và tiến độ của khách),
// ACCOUNT (nhà cung cấp đã liên kết, liên kết thêm, đặt mật khẩu, email, đăng xuất), CHANGE_PASSWORD, FORGOT_PASSWORD
// và RESET_PASSWORD (lấy lại mật khẩu qua email). Form vẫn là HTML thường gửi tới /api/auth/*: đăng nhập xong
// server chuyển về `returnTo` (tải lại trang để đọc cookie mới).

import type { Account, ProviderId } from "@/server/accounts";
import { RESET_TTL_MS } from "@/server/recovery";
import { scenePath } from "../scene";
import { SceneLink } from "../SceneContext";
import { PlayerAvatar } from "../AccountContext";
import { AccountStats } from "./AccountStats";
import { AvatarPicker } from "./AvatarPicker";
import { AuthCard, Divider } from "./AuthCard";
import { AuthSceneLink, OnArrival, ProviderButtons, ReturnLink } from "./AuthLinks";
import type { readAuthParams } from "./params";
import { LoginForm } from "./LoginForm";
import { ChangePasswordForm, EmailForm, ForgotPasswordForm, PASSWORD_ERROR, RegisterForm, ResetPasswordForm } from "./PasswordForms";
import { PROVIDER_NAME, ProviderLogo } from "./ProviderLogo";

type AuthParams = ReturnType<typeof readAuthParams>;

function Notice({ show, children }: { show: boolean; children: React.ReactNode }) {
  return show ? (
    <OnArrival>
      <Alert tone="success">{children}</Alert>
    </OnArrival>
  ) : null;
}

export function LoginScene({
  q,
  providers,
  guest,
  mail,
}: {
  q: AuthParams;
  providers: readonly ProviderId[];
  guest: boolean;
  mail: boolean;
}) {
  return (
    <AuthCard title="Trình danh" subtitle="Trình danh hiệu để vào trại. Chiến công theo bạn tới mọi nơi đặt chân." oauthError={q.oauthError}>
      <div className="mt-5 flex flex-col gap-3">
        <Notice show={q.emailVerified}>Thư tín đã xác nhận. Xin trình danh hiệu để vào trại.</Notice>
        <Notice show={q.passwordChanged}>Đã đổi mật lệnh và đăng xuất mọi máy. Xin trình danh lại bằng mật lệnh mới.</Notice>
        <ProviderButtons providers={providers} />
        <Divider>{providers.length > 0 ? "hoặc trình danh hiệu và mật lệnh" : "Trình danh hiệu và mật lệnh"}</Divider>
        <LoginForm username={q.username} error={q.error} messages={PASSWORD_ERROR} />
        {mail && (
          <p className="-mt-1 text-right text-sm">
            <AuthSceneLink scene="FORGOT_PASSWORD" className="ui-link text-on-wood-soft hover:text-primary hover:underline">
              Quên mật lệnh?
            </AuthSceneLink>
          </p>
        )}
        <p className="text-center text-sm text-on-wood-soft">
          Chưa có tên trong sổ quân?{" "}
          <AuthSceneLink scene="REGISTER" className="ui-link font-semibold text-primary hover:underline">
            Ghi danh
          </AuthSceneLink>
        </p>
        <Divider>hoặc</Divider>
        <ReturnLink className={buttonVariants({ variant: "secondary", fullWidth: true })}>
          {guest ? "Đi tiếp với thân phận lữ khách" : "Vào trại với thân phận lữ khách"}
        </ReturnLink>
        <p className="text-center text-caption text-on-wood-soft">
          Thân phận lữ khách chỉ ghi trong trình duyệt này, xóa dữ liệu trình duyệt là mất dấu. Ghi danh sau vẫn giữ được trận và chiến công đã có.
        </p>
      </div>
    </AuthCard>
  );
}

export function RegisterScene({ q, providers, mail }: { q: AuthParams; providers: readonly ProviderId[]; mail: boolean }) {
  return (
    <AuthCard title="Ghi danh" subtitle="Ghi tên vào sổ quân để giữ chiến công lâu dài. Trận đang đánh và tiến độ đã có được giữ nguyên." oauthError={q.oauthError}>
      <div className="mt-5 flex flex-col gap-3">
        <ProviderButtons providers={providers} />
        <Divider>{providers.length > 0 ? "hoặc tự đặt danh hiệu" : "Tự đặt danh hiệu"}</Divider>
        <RegisterForm username={q.username} error={q.error} mail={mail} />
        <p className="text-center text-sm text-on-wood-soft">
          Đã có tên trong sổ quân?{" "}
          <AuthSceneLink scene="LOGIN" className="ui-link font-semibold text-primary hover:underline">
            Trình danh
          </AuthSceneLink>
        </p>
      </div>
    </AuthCard>
  );
}

const dateVi = (ms: number) => new Date(ms).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });

/** Lối tắt từ trang Tài khoản tới các màn giữ tài sản của tài khoản. */
const SHORTCUTS = [
  { scene: "PROFILE", title: "Doanh Trại", note: "Tướng quân, đội hình, kho đồ" },
  { scene: "TIERS", title: "Ban Thưởng", note: "Thưởng bậc của các chế độ xếp hạng" },
  { scene: "LEADERBOARD", title: "Công Trạng", note: "Thứ hạng của bạn ở mọi bảng" },
  { scene: "QUESTS", title: "Nhiệm vụ", note: "Nhiệm vụ tuần và thành tựu" },
  { scene: "SHOP", title: "Cửa Hàng", note: "Tướng, trang bị, vật phẩm" },
] as const;

/**
 * Trang Tài khoản (Shan 18/11/2026): thẻ đầu trang (ảnh, tên, ngày ghi danh, nút vào chơi), dải tài sản đọc từ hồ sơ,
 * rồi các thẻ Liên kết, Danh hiệu và mật lệnh, Địa chỉ thư, Lối tắt, Rời trại. Form vẫn gửi tới /api/auth/*.
 */
export function AccountScene({
  q,
  account,
  linkable,
  mail,
}: {
  q: AuthParams;
  account: Account;
  linkable: readonly ProviderId[];
  mail: boolean;
}) {
  const here = scenePath("ACCOUNT");
  const providers = [...account.providers, ...linkable];
  const showMail = mail && !!(account.username || account.email);
  const desc = (t: string) => <p className="text-sm text-on-wood-soft">{t}</p>;
  const linkDescText = "Liên kết thêm để trình danh nhanh và còn đường vào trại khi quên mật lệnh.";
  const linkDesc = desc(linkDescText);
  const linkSummary =
    providers.length === 0
      ? "Máy chủ chưa mở liên kết"
      : account.providers.length > 0
        ? `Đã liên kết ${account.providers.map((p) => PROVIDER_NAME[p]).join(", ")}`
        : "Chưa liên kết";
  const links =
    providers.length === 0 ? (
      <p className="text-sm text-on-wood-soft">Máy chủ chưa mở trình danh bằng Google hay GitHub.</p>
    ) : (
      <ul className="flex flex-col gap-2">
        {providers.map((p) => {
          const linked = account.providers.includes(p);
          return (
            <li key={p} className="ui-frame-inset flex items-center gap-3 px-3 py-2">
              <ProviderLogo provider={p} className="size-6 shrink-0" />
              <span className="flex-1 font-semibold">{PROVIDER_NAME[p]}</span>
              {linked ? (
                <span className="rounded-full bg-jade/15 px-3 py-1 text-caption font-semibold text-jade">✓ Đã liên kết</span>
              ) : (
                <a href={`/api/auth/${p}?returnTo=${encodeURIComponent(here)}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Liên kết thêm {PROVIDER_NAME[p]}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    );
  const secretDescText = account.username ? "Danh hiệu dùng để trình danh cùng mật lệnh." : "Thêm danh hiệu và mật lệnh để trình danh không cần Google hay GitHub.";
  const secretDesc = desc(secretDescText);
  const secret = account.username ? (
    <>
      <p className="text-sm">
        Danh hiệu: <span className="font-semibold">{account.username}</span>
      </p>
      <Notice show={q.passwordReset}>Đã đặt mật lệnh mới. Các máy khác đã bị đăng xuất.</Notice>
      <SceneLink scene="CHANGE_PASSWORD" className={buttonVariants({ variant: "secondary", className: "self-start" })}>
        Đổi mật lệnh
      </SceneLink>
    </>
  ) : (
    <details open={q.error !== null} className="ui-frame-inset px-3 py-2">
      <summary className="cursor-pointer font-semibold text-on-wood pointer-coarse:py-3">Thêm danh hiệu và mật lệnh</summary>
      <div className="mt-3">
        <RegisterForm returnTo={here} username={q.username} error={q.error} label="Lưu danh hiệu" mail={mail} />
      </div>
    </details>
  );
  const mailDescText = "Địa chỉ thư đã xác nhận là đường lấy lại mật lệnh.";
  const mailDesc = desc(mailDescText);
  const mailBody = (
    <>
      <p className="text-sm">
        {account.email ? <span className="font-semibold break-all">{account.email}</span> : <span className="text-on-wood-soft">Chưa có địa chỉ thư.</span>}
      </p>
      <Notice show={q.emailVerified}>Thư tín đã xác nhận. Quên mật lệnh thì lấy lại qua địa chỉ thư này.</Notice>
      <Notice show={q.emailSent}>Đã gửi thư xác nhận. Xin mở thư và bấm đường dẫn trong đó.</Notice>
      {!account.email && <Alert tone="warning" className="text-caption">Chưa có địa chỉ thư thì quên mật lệnh là không lấy lại được.</Alert>}
      <details open={q.emailError !== null} className="ui-frame-inset px-3 py-2">
        <summary className="cursor-pointer font-semibold text-on-wood pointer-coarse:py-3">{account.email ? "Đổi địa chỉ thư" : "Thêm địa chỉ thư để lấy lại mật lệnh"}</summary>
        <div className="mt-3">
          <EmailForm current={account.email} error={q.emailError} />
        </div>
      </details>
    </>
  );
  const logout = (size?: "sm") => (
    <form action={`/api/auth/logout?returnTo=${encodeURIComponent(scenePath("LOGIN"))}`} method="post">
      <button type="submit" className={buttonVariants({ variant: "danger", size, className: size ? undefined : "w-full sm:w-auto" })}>
        Đăng xuất
      </button>
    </form>
  );
  return (
    <ModeScreen label="Tài khoản">
      {q.oauthError && (
        <OnArrival>
          <Alert>Liên kết chưa thành. Xin thử lại.</Alert>
        </OnArrival>
      )}
      <OrnateFrame level="hero" className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex shrink-0 flex-col items-center gap-2">
          {account.avatarUrl ? (
            // Ảnh đại diện từ Google/GitHub; nhỏ nên không cần tối ưu qua next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={account.avatarUrl} alt="Ảnh đại diện" className="size-16 shrink-0 rounded-full border-2 border-frame-gold object-cover sm:size-20" referrerPolicy="no-referrer" />
          ) : (
            <div aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-frame-gold bg-lacquer font-serif text-3xl sm:size-20 font-bold text-paper-hi">
              {account.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <AvatarPicker current={account.avatarUrl} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-caption font-semibold tracking-[0.15em] text-frame-gold uppercase max-sm:hidden">Tài khoản đã ghi danh</p>
            <h1 className="ui-title-on-wood truncate font-serif text-2xl font-bold">{account.name}</h1>
            <p className="mt-1 text-sm text-on-wood-soft">
              {account.username ? <>Danh hiệu <span className="font-semibold text-on-wood">{account.username}</span>, </> : null}
              Ghi danh từ {dateVi(account.createdAt)}<span className="max-sm:hidden">, trình danh gần nhất {dateVi(account.lastLoginAt)}</span>
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <ReturnLink className={buttonVariants({ size: "lg", className: "flex-1 sm:flex-none" })}>Vào chơi</ReturnLink>
            <SceneLink scene="PROFILE" className={buttonVariants({ variant: "secondary", size: "lg", className: "flex-1 sm:flex-none" })}>
              Doanh Trại
            </SceneLink>
          </div>
        </div>
        <AccountStats />
      </OrnateFrame>

      {/* Điện thoại (Shan 16/12/2026, kiểu trang cài đặt app): mỗi phần một hàng, bấm mở bảng trượt; bỏ Lối tắt vì trùng
          thanh điều hướng dưới. Từ 640px giữ các thẻ. */}
      <div className="flex flex-col gap-2 sm:hidden">
        <OptionRow title="Liên kết" summary={linkSummary} detail={<div className="flex flex-col gap-3">{linkDesc}{links}</div>} />
        <OptionRow title="Danh hiệu và mật lệnh" summary={account.username ?? "Chưa có, chỉ trình danh qua liên kết"} defaultOpen={q.error !== null}
          detail={<div className="flex flex-col gap-3">{secretDesc}{secret}</div>} />
        {showMail && (
          <OptionRow title="Địa chỉ thư" summary={account.email ?? "Chưa có địa chỉ thư"} defaultOpen={q.emailError !== null || q.emailVerified || q.emailSent}
            detail={<div className="flex flex-col gap-3">{mailDesc}{mailBody}</div>} />
        )}
        <OptionRow title="Rời trại" summary="Chiến công vẫn giữ trong tài khoản" action={logout("sm")} />
      </div>

      <div className="grid gap-4 max-sm:hidden lg:grid-cols-2">
        <OrnateFrame className="flex flex-col gap-3">
          <SectionTitle description={linkDescText}>Liên kết</SectionTitle>
          {links}
        </OrnateFrame>

        <OrnateFrame className="flex flex-col gap-3">
          <SectionTitle description={secretDescText}>Danh hiệu và mật lệnh</SectionTitle>
          {secret}
        </OrnateFrame>

        {showMail && (
          <OrnateFrame className="flex flex-col gap-3">
            <SectionTitle description={mailDescText}>Địa chỉ thư</SectionTitle>
            {mailBody}
          </OrnateFrame>
        )}

        <OrnateFrame className="flex flex-col gap-3">
          <SectionTitle>Lối tắt</SectionTitle>
          <ul className="grid gap-2 sm:grid-cols-2">
            {SHORTCUTS.map((c) => (
              <li key={c.scene}>
                <SceneLink scene={c.scene} className="ui-frame-inset flex min-h-14 items-center gap-3 px-3 py-2 hover:border-frame-gold">
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif font-semibold text-title-on-wood">{c.title}</span>
                    <span className="block text-caption text-on-wood-soft">{c.note}</span>
                  </span>
                  <span aria-hidden className="text-frame-gold">›</span>
                </SceneLink>
              </li>
            ))}
          </ul>
        </OrnateFrame>

        <OrnateFrame className="flex flex-col gap-3">
          <SectionTitle description="Rời trại trên máy này. Chiến công vẫn giữ trong tài khoản, trình danh lại là có.">Rời trại</SectionTitle>
          {logout()}
        </OrnateFrame>
      </div>
    </ModeScreen>
  );
}

/** Đổi mật lệnh thành màn riêng cùng thư cuộn với Trình danh (Shan 23/12/2026); đổi xong mọi máy phải trình danh lại. */
export function ChangePasswordScene({ q, account }: { q: AuthParams; account: Pick<Account, "name" | "username" | "avatarUrl"> }) {
  const { username } = account;
  return (
    <AuthCard title="Đổi mật lệnh" subtitle={username ? "Đổi xong, mọi máy phải trình danh lại bằng mật lệnh mới." : undefined}>
      <div className="mx-auto mt-4 flex w-full max-w-md flex-col gap-4">
        {/* Tên đứng nổi giữa thư để biết chắc đang đổi mật lệnh của ai (Shan 23/12/2026). */}
        <div className="flex items-center justify-center gap-3 border-y-2 border-current/25 py-2 sm:flex-col sm:gap-1.5 sm:text-center [@media(max-height:880px)]:flex-row [@media(max-height:880px)]:text-left">
          <PlayerAvatar className="size-14 shrink-0 shadow-md [@media(min-height:821px)]:sm:size-20" />
          <div className="min-w-0">
            <p className="text-caption tracking-[0.12em] text-on-wood-soft uppercase">Danh hiệu</p>
            <p className="font-serif text-2xl leading-tight font-extrabold break-words text-primary sm:text-3xl">{username ?? account.name}</p>
          </div>
        </div>
        {username ? (
          <ChangePasswordForm username={username} error={q.error} />
        ) : (
          <Alert className="text-sm">Tài khoản này chưa có mật lệnh. Thêm danh hiệu và mật lệnh ở trang Tài khoản.</Alert>
        )}
        <p className="text-center text-sm text-on-wood-soft">
          <SceneLink scene="ACCOUNT" className="ui-link font-semibold text-primary hover:underline">
            Về Tài khoản
          </SceneLink>
        </p>
      </div>
    </AuthCard>
  );
}

/** Ba bước lấy lại mật lệnh, đứng trước ô nhập. */
const FORGOT_STEPS = [
  "Xưng danh hiệu hoặc địa chỉ thư của tài khoản.",
  "Mở thư gửi tới địa chỉ đã xác nhận, bấm đường dẫn trong thư.",
  `Đặt mật lệnh mới. Đường dẫn dùng một lần, trong ${RESET_TTL_MS / 60_000} phút.`,
];

export function ForgotPasswordScene({ q, mail }: { q: AuthParams; mail: boolean }) {
  return (
    <AuthCard title="Quên mật lệnh" subtitle={mail ? "Xưng danh với trạm thư, thư đặt lại mật lệnh sẽ tới tận tay." : undefined}>
      <div className="mx-auto mt-5 flex w-full max-w-md flex-col gap-4">
        {!mail ? (
          <p className="text-center text-sm text-on-wood-soft">Trạm thư chưa mở nên chưa lấy lại được mật lệnh.</p>
        ) : q.sent ? (
          <Alert tone="success">
            Nếu thông tin đúng và tài khoản đã xác nhận email, thư đặt lại mật lệnh đang trên đường tới. Đường dẫn trong thư dùng được
            một lần trong {RESET_TTL_MS / 60_000} phút. Không thấy thì xem cả thư mục thư rác.
          </Alert>
        ) : (
          <>
            <ol className="flex flex-col gap-3 border-y-2 border-current/25 py-4">
              {FORGOT_STEPS.map((step, i) => (
                <li key={step} className="flex items-center gap-3 text-sm">
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-primary font-serif font-bold text-primary">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <ForgotPasswordForm />
          </>
        )}
        <p className="text-center text-sm text-on-wood-soft">
          <AuthSceneLink scene="LOGIN" className="ui-link font-semibold text-primary hover:underline">
            Quay lại cổng trại
          </AuthSceneLink>
        </p>
      </div>
    </AuthCard>
  );
}

export function ResetPasswordScene({ q }: { q: AuthParams }) {
  return (
    <AuthCard title="Đặt lại mật lệnh" subtitle="Đặt xong, mọi máy phải trình danh lại bằng mật lệnh mới.">
      <div className="mx-auto mt-5 flex w-full max-w-md flex-col gap-4">
        {q.token ? (
          <ResetPasswordForm token={q.token} error={q.error} />
        ) : (
          <Alert role="alert" className="text-sm">
            {q.error === "badToken" ? "Đường dẫn đã dùng rồi hoặc hết hạn." : "Đường dẫn thiếu mã đặt lại."} Xin gửi yêu cầu mới.
          </Alert>
        )}
        <p className="text-center text-sm text-on-wood-soft">
          <AuthSceneLink scene="FORGOT_PASSWORD" className="ui-link font-semibold text-primary hover:underline">
            Gửi lại thư đặt lại mật lệnh
          </AuthSceneLink>
        </p>
      </div>
    </AuthCard>
  );
}
