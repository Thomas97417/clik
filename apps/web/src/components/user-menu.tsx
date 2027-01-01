import { defaultAvatar } from "@clik/avatars";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, Earth, FolderOpen, LogOut, Settings } from "lucide-react";
import BrickAvatar from "@/components/ui/brick-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrentUser } from "@/hooks/use-current-user";
import { authClient } from "@/lib/auth-client";

const itemClass =
  "min-h-11 cursor-pointer gap-2.75 rounded-[9px] px-3 text-[13px] font-medium data-highlighted:bg-[#edf3ff] data-highlighted:text-[#2456be]";

export default function UserMenu() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const avatar = (
    <span
      className="header-avatar size-8 shrink-0 rounded-full bg-[#e7edfa] has-[svg]:bg-transparent"
      aria-hidden="true"
    >
      {user && (
        <BrickAvatar
          className="pointer-events-none size-full data-[avatar-ring=none]:rounded-full"
          avatar={user.avatar ?? defaultAvatar(user._id)}
        />
      )}
    </span>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={user?.name ? `Compte de ${user.name}` : "Mon compte"}
        className="header-user-trigger group/account inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl text-[#647894] hover:text-primary aria-expanded:text-primary max-sm-wide:hover:bg-[#edf3ff] max-sm-wide:aria-expanded:bg-[#edf3ff]"
      >
        {avatar}
        <ChevronDown
          className="header-account-chevron transition-transform group-aria-expanded/account:rotate-180 motion-reduce:transition-none max-sm-wide:hidden"
          size={14}
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="header-account-menu w-70 max-w-[calc(100vw-24px)] rounded-[15px] border border-[#e0e6f0] bg-white p-1.25 text-foreground shadow-[0_10px_24px_#172f5620,0_2px_4px_#172e5110] ring-0"
        sideOffset={15}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="header-menu-identity flex items-center gap-2.75 px-3 py-3.5">
            {avatar}
            <div className="min-w-0">
              <p className="header-menu-name text-[13px] font-semibold leading-normal wrap-anywhere text-foreground">
                {user?.name || "Mon compte"}
              </p>
              <p className="header-menu-email text-[11px] leading-normal wrap-anywhere text-[#566a87]">
                {user?.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="mx-1.75 my-0.5" />
          <DropdownMenuItem
            className={itemClass}
            onClick={() => navigate({ to: "/projects" })}
          >
            <FolderOpen size={17} aria-hidden="true" />
            Mes créations
          </DropdownMenuItem>
          {user && (
            <DropdownMenuItem
              className={itemClass}
              onClick={() =>
                navigate({
                  to: "/gallery/user/$userId",
                  params: { userId: user._id },
                })
              }
            >
              <Earth size={17} aria-hidden="true" />
              Ma page publique
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className={itemClass}
            onClick={() => navigate({ to: "/settings" })}
          >
            <Settings size={17} aria-hidden="true" />
            Paramètres
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="mx-1.75 my-0.5" />
        <DropdownMenuItem
          className="min-h-11 cursor-pointer gap-2.75 rounded-[9px] px-3 text-[13px] font-medium data-[variant=destructive]:text-[#b3453c] data-highlighted:bg-[#fff1ef] data-highlighted:text-[#9d3b33]"
          variant="destructive"
          onClick={() => {
            authClient.signOut({
              fetchOptions: {
                onSuccess: () => {
                  navigate({ to: "/" });
                  location.reload();
                },
              },
            });
          }}
        >
          <LogOut size={17} aria-hidden="true" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
