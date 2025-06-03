import { Sheet, SheetContent } from '@/components/ui/sheet';
import { mergeButtonRefs } from '@/lib/merge-button-refs';
import { cn } from '@/lib/utils';
import React from 'react';
import usePanelResize from '../hook/use-panel-resize';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';

const PANEL_COOKIE_NAME = 'sidebar:state';
const PANEL_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const PANEL_WIDTH = '16rem';
const PANEL_WIDTH_ICON = '3rem';
const PANEL_KEYBOARD_SHORTCUT = 'b';

//* new constants for sidebar resizing
const MIN_PANEL_WIDTH = '8rem';
const MAX_PANEL_WIDTH = '32rem';

type PanelContext = {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  togglePanel: () => void;
  //* new properties for sidebar resizing
  width: string;
  setWidth: (width: string) => void;
  //* new properties for tracking is dragging rail
  isDraggingRail: boolean;
  setIsDraggingRail: (isDraggingRail: boolean) => void;
};

const PanelContext = React.createContext<PanelContext | null>(null);

function usePanel() {
  const context = React.useContext(PanelContext);
  if (!context) {
    throw new Error('usePanel must be used within a PanelProvider.');
  }

  return context;
}

const PanelProvider = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    defaultOpen?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    //* new prop for default width
    defaultWidth?: string;
  }
>(
  (
    {
      defaultOpen = true,
      open: openProp,
      onOpenChange: setOpenProp,
      className,
      style,
      children,
      defaultWidth = PANEL_WIDTH,
      ...props
    },
    ref
  ) => {
    const isMobile = useIsMobile();
    //* new state for sidebar width
    const [width, setWidth] = React.useState(defaultWidth);
    const [openMobile, setOpenMobile] = React.useState(false);
    //* new state for tracking is dragging rail
    const [isDraggingRail, setIsDraggingRail] = React.useState(false);

    // This is the internal state of the sidebar.
    // We use openProp and setOpenProp for control from outside the component.
    const [_open, _setOpen] = React.useState(defaultOpen);
    const open = openProp ?? _open;
    const setOpen = React.useCallback(
      (value: boolean | ((value: boolean) => boolean)) => {
        const openState = typeof value === 'function' ? value(open) : value;
        if (setOpenProp) {
          setOpenProp(openState);
        } else {
          _setOpen(openState);
        }

        // This sets the cookie to keep the sidebar state.
        document.cookie = `${PANEL_COOKIE_NAME}=${openState}; path=/; max-age=${PANEL_COOKIE_MAX_AGE}`;
      },
      [setOpenProp, open]
    );

    // Helper to toggle the sidebar.
    const togglePanel = React.useCallback(() => {
      return isMobile
        ? setOpenMobile((open) => !open)
        : setOpen((open) => !open);
    }, [
      isMobile,
      setOpen,
      //* remove setOpenMobile from dependencies because setOpenMobile are state setters created by useState
      // setOpenMobile
    ]);

    // Adds a keyboard shortcut to toggle the sidebar.
    React.useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (
          event.key === PANEL_KEYBOARD_SHORTCUT &&
          (event.metaKey || event.ctrlKey)
        ) {
          event.preventDefault();
          togglePanel();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [togglePanel]);

    // We add a state so that we can do data-state="expanded" or "collapsed".
    // This makes it easier to style the sidebar with Tailwind classes.
    const state = open ? 'expanded' : 'collapsed';

    const contextValue = React.useMemo<PanelContext>(
      () => ({
        state,
        open,
        setOpen,
        isMobile,
        openMobile,
        setOpenMobile,
        togglePanel,
        //* new context for sidebar resizing
        width,
        setWidth,
        //* new context for tracking is dragging rail
        isDraggingRail,
        setIsDraggingRail,
      }),
      [
        state,
        open,
        setOpen,
        isMobile,
        openMobile,
        //* remove setOpenMobile from dependencies because setOpenMobile are state setters created by useState
        // setOpenMobile,
        togglePanel,
        //* add width to dependencies
        width,
        //* add isDraggingRail to dependencies
        isDraggingRail,
      ]
    );

    return (
      <PanelContext.Provider value={contextValue}>
        <TooltipProvider delayDuration={0}>
          <div
            style={
              {
                // * update '--sidebar-width' to use the new width state
                '--sidebar-width': width,
                '--sidebar-width-icon': PANEL_WIDTH_ICON,
                ...style,
              } as React.CSSProperties
            }
            className={cn(
              'group/sidebar-wrapper flex has-data-[variant=inset]:bg-sidebar',
              className
            )}
            ref={ref}
            {...props}
          >
            {children}
          </div>
        </TooltipProvider>
      </PanelContext.Provider>
    );
  }
);
PanelProvider.displayName = 'PanelProvider';

const Panel = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    side?: 'left' | 'right';
    variant?: 'sidebar' | 'floating' | 'inset';
    collapsible?: 'offcanvas' | 'icon' | 'none';
  }
>(
  (
    {
      side = 'left',
      variant = 'sidebar',
      collapsible = 'offcanvas',
      className,
      children,
      ...props
    },
    ref
  ) => {
    const {
      isMobile,
      state,
      openMobile,
      setOpenMobile,
      //* new property for tracking is dragging rail
      isDraggingRail,
    } = usePanel();

    if (collapsible === 'none') {
      return (
        <div
          className={cn(
            'flex h-full  flex-col bg-sidebar text-sidebar-foreground',
            className
          )}
          ref={ref}
          {...props}
        >
          {children}
        </div>
      );
    }

    if (isMobile) {
      return (
        <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
          <SheetContent
            data-sidebar='sidebar'
            data-mobile='true'
            className=' bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden'
            side={side}
          >
            <div className='flex h-full w-full flex-col'>{children}</div>
          </SheetContent>
        </Sheet>
      );
    }

    return (
      <div
        ref={ref}
        className='group peer hidden md:block text-sidebar-foreground'
        data-state={state}
        data-collapsible={state === 'collapsed' ? collapsible : ''}
        data-variant={variant}
        data-side={side}
        //* add data-dragging attribute
        data-dragging={isDraggingRail}
      >
        {/* This is what handles the sidebar gap on desktop */}
        <div
          className={cn(
            'duration-200 w-[var(--sidebar-width)] bg-transparent transition-[width] ease-linear',
            'group-data-[collapsible=offcanvas]:w-0',
            'group-data-[side=right]:rotate-180',
            variant === 'floating' || variant === 'inset'
              ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
              : 'group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)]',
            //* set duration to 0 for all elements when dragging
            'group-data-[dragging=true]:duration-0! group-data-[dragging=true]_*:!duration-0'
          )}
        />
        <div
          className={cn(
            'duration-200 w-[var(--sidebar-width)] inset-y-0 z-10 hidden transition-[left,right,width] ease-linear md:flex',
            side === 'left'
              ? 'left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]'
              : 'right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]',
            // Adjust the padding for floating and inset variants.
            variant === 'floating' || variant === 'inset'
              ? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]'
              : 'group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)] group-data-[side=left]:border-r group-data-[side=right]:border-l',
            //* set duration to 0 for all elements when dragging
            'group-data-[dragging=true]:duration-0! group-data-[dragging=true]_*:!duration-0',
            className
          )}
          {...props}
        >
          <div
            data-sidebar='sidebar'
            className='w-full flex flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow-sm'
          >
            {children}
          </div>
        </div>
      </div>
    );
  }
);
Panel.displayName = 'Panel';

const PanelTrigger = React.forwardRef<
  React.ElementRef<typeof Button>,
  React.ComponentProps<typeof Button>
>(({ className, onClick, ...props }, ref) => {
  const { togglePanel } = usePanel();

  return (
    <Button
      ref={ref}
      data-sidebar='trigger'
      variant='ghost'
      size='icon'
      className={cn('h-7 w-7', className)}
      onClick={(event) => {
        onClick?.(event);
        togglePanel();
      }}
      {...props}
    >
      <PanelLeft />
      <span className='sr-only'>Toggle Sidebar</span>
    </Button>
  );
});
PanelTrigger.displayName = 'PanelTrigger';

const PanelRail = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'> & {
    //* new prop for enabling drag
    enableDrag?: boolean;
    direction?: 'left' | 'right';
  }
>(({ className, enableDrag = true, direction = 'right', ...props }, ref) => {
  const { togglePanel, setWidth, state, width, setIsDraggingRail } = usePanel();

  const { dragRef, handleMouseDown } = usePanelResize({
    direction,
    enableDrag,
    onResize: setWidth,
    onToggle: togglePanel,
    currentWidth: width,
    isCollapsed: state === 'collapsed',
    minResizeWidth: MIN_PANEL_WIDTH,
    maxResizeWidth: MAX_PANEL_WIDTH,
    setIsDraggingRail,
    widthCookieName: 'sidebar:width',
    widthCookieMaxAge: 60 * 60 * 24 * 7, // 1 week
  });

  //* Merge external ref with our dragRef
  const combinedRef = React.useMemo(
    () => mergeButtonRefs([ref, dragRef]),
    [ref, dragRef]
  );

  return (
    <button
      //* updated ref to use combinedRef
      ref={combinedRef}
      data-sidebar='rail'
      aria-label='Toggle Panel'
      tabIndex={-1}
      // onClick={togglePanel}
      //* replace onClick with onMouseDown
      onMouseDown={handleMouseDown}
      title='Toggle Panel'
      className={cn(
        'inset-y-0 z-20 hidden -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border group-data-[side=left]:-right-4 group-data-[side=right]:left-0 sm:flex',
        'cursor-ew-resize',
        'group-data-[side=left]:group-data-[state=collapsed]:cursor-e-resize group-data-[side=right]:group-data-[state=collapsed]:cursor-w-resize',
        'group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar',
        '[[data-side=left][data-collapsible=offcanvas]_&]:-right-2',
        '[[data-side=right][data-collapsible=offcanvas]_&]:-left-2',
        className
      )}
      {...props}
    />
  );
});

PanelRail.displayName = 'PanelRail';

export { Panel, PanelRail, PanelProvider };
