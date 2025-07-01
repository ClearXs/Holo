import { ChevronsUpDown, LogOut, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { ConfirmDialog } from '../confirm-dialog';
import { useState } from 'react';
import {
  IconBrandProducthunt,
  IconHelp,
  IconSettings,
} from '@tabler/icons-react';
import useSettingsDialogStore from '@/store/settings';

export type NavUserProps = {
  user: {
    name: string;
    email: string;
    avatar: string;
  };

  onLogout?: () => Promise<void>;
};

export function NavUser({ user, onLogout }: NavUserProps) {
  const { isMobile } = useSidebar();
  const [open, setOpen] = useState<'logout' | undefined>(undefined);
  const settingsDialogStore = useSettingsDialogStore();

  return (
    <>
      <ConfirmDialog
        open={open === 'logout'}
        title='Log out'
        desc='Are you sure you want to log out?'
        confirmText='Log out'
        cancelText='Cancel'
        onOpenChange={setOpen}
        handleConfirm={() => {
          if (onLogout) {
            onLogout()
              .then(() => {
                setOpen(undefined);
              })
              .catch((err) => {
                console.error(err);
              });
          } else {
            setOpen(undefined);
          }
        }}
      />
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size='lg'
                className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
              >
                <Avatar className='h-8 w-8 rounded-lg'>
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className='rounded-lg'>SN</AvatarFallback>
                </Avatar>
                <div className='grid flex-1 text-left text-sm leading-tight'>
                  <span className='truncate font-semibold'>{user.name}</span>
                  <span className='truncate text-xs'>{user.email}</span>
                </div>
                <ChevronsUpDown className='ml-auto size-4' />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className='w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg'
              side={isMobile ? 'bottom' : 'right'}
              align='end'
              sideOffset={4}
            >
              <DropdownMenuLabel className='p-0 font-normal'>
                <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
                  <Avatar className='h-8 w-8 rounded-lg'>
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className='rounded-lg'>SN</AvatarFallback>
                  </Avatar>
                  <div className='grid flex-1 text-left text-sm leading-tight'>
                    <span className='truncate font-semibold'>{user.name}</span>
                    <span className='truncate text-xs'>{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Sparkles />
                  Upgrade to Pro
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => settingsDialogStore.setOpen(true)}
                >
                  <IconSettings />
                  <span>Settings</span>
                  <kbd className='absolute right-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex'>
                    <span className='text-xs'>⌘</span>,
                  </kbd>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {}}>
                  <IconHelp aria-hidden='true' />
                  <span>Help Center</span>
                  <kbd className='absolute right-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex'>
                    <span className='text-xs'>⌘</span>H
                  </kbd>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {}}>
                  <IconBrandProducthunt aria-hidden='true' />
                  <span>Cost</span>
                  <kbd className='absolute right-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex'>
                    <span className='text-xs'>⌘</span>C
                  </kbd>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setOpen('logout');
                }}
              >
                <LogOut />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
