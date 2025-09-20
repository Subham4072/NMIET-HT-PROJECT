import { Bell, ChevronDown, Moon, Sun, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { NotificationDropdown } from "@/components/ui/NotificationDropdown";
import { useState } from "react";

interface TopNavProps {
  isDark: boolean;
  toggleTheme: () => void;
}

export function TopNav({ isDark, toggleTheme }: TopNavProps) {
  return (
    <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between transition-military">
      {/* Left: Project Title */}
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-bold text-foreground">AEGIS Defense Command</h1>
      </div>

      {/* Right: User Profile, Notifications, Theme Toggle */}
      <div className="flex items-center space-x-4">
        {/* Enhanced Notifications */}
        <NotificationDropdown className="transition-military hover:bg-accent/20" />

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="transition-military hover:bg-accent/20"
        >
          {isDark ? (
            <Sun className="h-5 w-5 text-military-warning" />
          ) : (
            <Moon className="h-5 w-5 text-military-slate" />
          )}
        </Button>

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center space-x-2 transition-military">
              <div className="w-8 h-8 rounded-full bg-military-olive flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-sm font-medium text-foreground">Col. Sarah Mitchell</div>
                <div className="text-xs text-muted-foreground">Operations Commander</div>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-card border border-border">
            <DropdownMenuItem className="text-foreground hover:bg-accent/20 transition-military">
              <User className="mr-2 h-4 w-4" />
              Profile Settings
            </DropdownMenuItem>
            <DropdownMenuItem className="text-foreground hover:bg-accent/20 transition-military">
              Security Clearance: Level 5
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-military-crimson hover:bg-destructive/20 transition-military">
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}