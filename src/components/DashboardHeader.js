"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DashboardHeader({ username, balance, onLogout, onGenerateKey }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setShowDropdown]);

  return (
    <div className="w-full flex justify-between items-center bg-card p-4 rounded-lg shadow-md mb-6 relative border border-border"> {/* Use theme colors */}
      <div className="flex items-center gap-4">
        <Button onClick={onGenerateKey}>Generate Key</Button>
      </div>
      <div className="flex items-center gap-4 relative">
        <span className="text-lg text-muted-foreground"> {/* Use theme colors */}
          Balance: <strong className="text-foreground">₹{balance}</strong> {/* Use theme colors */}
        </span>
        <span className="text-lg font-semibold text-foreground">{username}</span> {/* Use theme colors */}
        <div className="relative" ref={profileRef}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="cursor-pointer">
                <AvatarImage src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40 bg-popover shadow-lg rounded-lg overflow-hidden border border-border"> {/* Use theme colors */}
              <DropdownMenuItem onClick={onLogout} className="text-foreground hover:bg-secondary"> {/* Use theme colors */}
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}