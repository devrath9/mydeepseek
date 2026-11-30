import { LogOut, ShieldCheck, User } from "lucide-react";

const ProfileModal = ({ username = "User", email = "", logout }) => {
  const initial = username?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="w-72 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 text-zinc-100 shadow-2xl shadow-black/60 backdrop-blur-md">
      {/* Profile Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white ring-2 ring-white/10">
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-100">
            {username}
          </p>
          <p className="truncate text-xs text-zinc-400">{email}</p>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-white/10" />

      {/* Actions */}
      <div className="flex flex-col gap-1 p-1.5">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white">
          <User className="h-4 w-4 text-zinc-400" />
          <span className="truncate">{username}</span>
        </div>

         <div className="border-t border-white/10" />

       <button
          onClick={(e) => {
           e.currentTarget.disabled = true;
           e.currentTarget.innerText = "Signing out...";
           logout();
          }}
    
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>

      

      {/* Footer */}
      <div className="flex items-center justify-center gap-1.5 border-t border-white/10 bg-zinc-950/60 px-4 py-2.5 text-[11px] text-zinc-500">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
        <span>
          Secured by{" "}
          <span className="font-medium  text-primary">Clerk</span>
        </span>
      </div>
    </div>
  );
};

export default ProfileModal;
