export function AccountNoticeBanner({ code }: { code: string }) {
  if (code === "already-signed-in") {
    return (
      <div
        role="status"
        className="mb-6 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
      >
        You are already signed in. Manage your profile below or{" "}
        <a href="/" className="font-medium text-primary underline">
          return to the homepage
        </a>
        .
      </div>
    );
  }
  return null;
}