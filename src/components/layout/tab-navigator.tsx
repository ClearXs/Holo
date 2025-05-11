'use client';

import type React from 'react';

import { useState, useRef, useEffect } from 'react';
import {
  Search,
  Settings,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  XCircle,
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface TabItem {
  id: string;
  title: string;
  path: string;
}

export function TabNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(false);

  // Context menu state
  const [contextMenu, setContextMenu] = useState<{
    show: boolean;
    x: number;
    y: number;
    tabId: string;
  }>({
    show: false,
    x: 0,
    y: 0,
    tabId: '',
  });

  const tabs: TabItem[] = [
    { id: 'home', title: 'Home', path: '/' },
    { id: 'knowledge', title: 'Knowledge Base', path: '/knowledge' },
    { id: 'zep', title: 'Zep-ATemporal Knowledge', path: '/zep' },
    { id: 'personal', title: 'Personal Knowledge', path: '/personal' },
    { id: 'auth', title: 'Knowledge Base Auth', path: '/auth' },
    { id: 'marketing', title: 'Knowledge Marketing', path: '/marketing' },
    { id: 'library', title: 'Knowledge Library', path: '/library' },
    { id: 'models', title: 'Knowledge Base Models', path: '/models' },
  ];

  const [searchValue, setSearchValue] = useState('');

  const handleTabClick = (path: string) => {
    router.push(path);
  };

  const closeTab = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    // In a real app, you would remove the tab from the tabs array
    console.log('Close tab:', id);
  };

  const handleContextMenu = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault();
    setContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      tabId,
    });
  };

  const closeContextMenu = () => {
    setContextMenu((prev) => ({ ...prev, show: false }));
  };

  // Context menu actions
  const closeOtherTabs = (tabId: string) => {
    console.log('Close other tabs except:', tabId);
    closeContextMenu();
  };

  const closeAllTabs = () => {
    console.log('Close all tabs');
    closeContextMenu();
  };

  const reloadTab = (tabId: string) => {
    console.log('Reload tab:', tabId);
    closeContextMenu();
  };

  const duplicateTab = (tabId: string) => {
    console.log('Duplicate tab:', tabId);
    closeContextMenu();
  };

  const checkScroll = () => {
    if (tabsContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabsContainerRef.current;
      setShowLeftScroll(scrollLeft > 0);
      setShowRightScroll(scrollLeft < scrollWidth - clientWidth);
    }
  };

  const scrollLeft = () => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const container = tabsContainerRef.current;
    if (container) {
      checkScroll();
      container.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);

      return () => {
        container.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
  }, []);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (contextMenu.show) {
        closeContextMenu();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [contextMenu.show]);

  return (
    <div className='border-b bg-gray-50 relative'>
      <div className='flex items-center h-10'>
        {showLeftScroll && (
          <button
            onClick={scrollLeft}
            className='absolute left-0 z-10 h-10 w-6 flex items-center justify-center bg-gradient-to-r from-gray-50 to-transparent'
          >
            <ChevronLeft className='h-4 w-4' />
          </button>
        )}

        <div
          ref={tabsContainerRef}
          className='flex-1 flex items-center overflow-x-auto scrollbar-hide'
        >
          {tabs.map((tab) => {
            const isActive = pathname === tab.path;
            return (
              <div
                key={tab.id}
                onClick={() => handleTabClick(tab.path)}
                onContextMenu={(e) => handleContextMenu(e, tab.id)}
                className={cn(
                  'flex items-center h-10 px-4 min-w-[120px] max-w-[200px] relative group cursor-pointer',
                  isActive
                    ? 'bg-white text-black'
                    : 'hover:bg-gray-100 text-gray-700'
                )}
              >
                <span className='truncate flex-1'>{tab.title}</span>
                <button
                  onClick={(e) => closeTab(tab.id, e)}
                  className={cn(
                    'ml-2 rounded-full p-0.5 hover:bg-gray-200',
                    isActive || 'opacity-0 group-hover:opacity-100'
                  )}
                >
                  <X className='h-3 w-3' />
                </button>
              </div>
            );
          })}
        </div>

        {showRightScroll && (
          <button
            onClick={scrollRight}
            className='absolute right-[280px] z-10 h-10 w-6 flex items-center justify-center bg-gradient-to-l from-gray-50 to-transparent'
          >
            <ChevronRight className='h-4 w-4' />
          </button>
        )}
      </div>

      {contextMenu.show && (
        <div
          className='fixed z-50 bg-white rounded-md shadow-md border py-1 w-48'
          style={{
            top: `${contextMenu.y}px`,
            left: `${contextMenu.x}px`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className='px-2 py-1.5 text-xs text-gray-500 border-b mb-1'>
            Tab Options
          </div>
          <button
            className='flex items-center w-full px-3 py-1.5 text-sm hover:bg-gray-100 text-left'
            onClick={() => reloadTab(contextMenu.tabId)}
          >
            <RotateCw className='h-4 w-4 mr-2' />
            Reload
          </button>
          <button
            className='flex items-center w-full px-3 py-1.5 text-sm hover:bg-gray-100 text-left'
            onClick={() => duplicateTab(contextMenu.tabId)}
          >
            <svg
              className='h-4 w-4 mr-2'
              viewBox='0 0 24 24'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path
                d='M16 16V8H8M8 8H16M8 8V16M8 16H16'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
              />
            </svg>
            Duplicate
          </button>
          <DropdownMenuSeparator />
          <button
            className='flex items-center w-full px-3 py-1.5 text-sm hover:bg-gray-100 text-left'
            onClick={() => closeTab(contextMenu.tabId)}
          >
            <X className='h-4 w-4 mr-2' />
            Close
          </button>
          <button
            className='flex items-center w-full px-3 py-1.5 text-sm hover:bg-gray-100 text-left'
            onClick={() => closeOtherTabs(contextMenu.tabId)}
          >
            <XCircle className='h-4 w-4 mr-2' />
            Close Others
          </button>
          <button
            className='flex items-center w-full px-3 py-1.5 text-sm hover:bg-gray-100 text-left'
            onClick={closeAllTabs}
          >
            <svg
              className='h-4 w-4 mr-2'
              viewBox='0 0 24 24'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path
                d='M5 5L19 19M5 19L19 5'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
              />
            </svg>
            Close All
          </button>
        </div>
      )}
    </div>
  );
}
