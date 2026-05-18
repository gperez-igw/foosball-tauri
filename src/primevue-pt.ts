/**
 * PrimeVue Pass-Through (PT) configuration
 * Unstyled mode: all visual styling via Tailwind utility classes
 * Reference: designer/system.md, designer/components.md
 */

export const ptConfig = {
  button: {
    root: ({ props }: { props: Record<string, unknown> }) => ({
      class: [
        // Base
        'inline-flex items-center justify-center gap-2 font-body font-semibold text-base',
        'rounded-lg min-h-[48px] px-5 transition-all duration-150 cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        // Variants
        !props.severity && !props.outlined && !props.text && !props.ghost && [
          'bg-teal-500 text-white hover:bg-teal-600 active:bg-teal-700',
          'focus-visible:ring-teal-500',
          props.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        ],
        props.severity === 'danger' && [
          'bg-error-500 text-white hover:bg-red-700 active:bg-red-800',
          'focus-visible:ring-error-500',
          props.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        ],
        props.severity === 'accent' && [
          'bg-amber-500 text-white hover:bg-amber-600 active:bg-amber-700',
          'focus-visible:ring-amber-500',
          props.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        ],
        props.outlined && [
          'bg-transparent border-2 border-teal-500 text-teal-500',
          'hover:bg-teal-50 dark:hover:bg-teal-900/20',
          'focus-visible:ring-teal-500',
          props.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        ],
        (props.text || props.ghost) && [
          'bg-transparent text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/20',
          'focus-visible:ring-teal-500',
          props.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        ],
        props.fluid && 'w-full',
      ],
    }),
    icon: { class: 'w-5 h-5' },
    loadingIcon: { class: 'w-5 h-5 animate-spin' },
    label: { class: 'font-semibold' },
  },

  dialog: {
    root: {
      class: [
        'bg-[var(--color-surface-raised)] text-[var(--color-text-primary)]',
        'rounded-2xl shadow-dialog overflow-hidden',
        'max-h-[90vh] flex flex-col',
      ],
    },
    mask: {
      class: 'fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center',
    },
    header: {
      class: 'flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]',
    },
    title: { class: 'font-heading text-xl font-semibold text-[var(--color-text-primary)]' },
    closeButton: {
      class: [
        'flex items-center justify-center w-10 h-10 rounded-full',
        'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]',
        'transition-colors duration-150 cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
      ],
    },
    content: { class: 'flex-1 overflow-y-auto px-5 py-4' },
    footer: {
      class: 'flex items-center justify-end gap-3 px-5 py-4 border-t border-[var(--color-border)]',
    },
  },

  toast: {
    root: { class: 'fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full px-4' },
    message: ({ props }: { props: Record<string, unknown> }) => ({
      class: [
        'flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg',
        'animate-entry transition-all duration-200',
        props.message && (props.message as { severity: string }).severity === 'error'
          ? 'bg-error-100 text-error-500 dark:bg-red-900/40 dark:text-red-300'
          : '',
        props.message && (props.message as { severity: string }).severity === 'success'
          ? 'bg-success-100 text-success-500 dark:bg-green-900/40 dark:text-green-300'
          : '',
        props.message && (props.message as { severity: string }).severity === 'warn'
          ? 'bg-warning-100 text-warning-500 dark:bg-yellow-900/40 dark:text-yellow-300'
          : '',
        props.message && (props.message as { severity: string }).severity === 'info'
          ? 'bg-info-100 text-info-500 dark:bg-blue-900/40 dark:text-blue-300'
          : '',
      ],
    }),
    messageContent: { class: 'flex-1 text-sm font-body' },
    messageText: { class: 'font-medium' },
    messageDetail: { class: 'text-xs opacity-80 mt-0.5' },
    closeButton: {
      class: [
        'flex items-center justify-center w-7 h-7 rounded-full opacity-70 hover:opacity-100',
        'transition-opacity duration-150 cursor-pointer flex-shrink-0',
      ],
    },
  },

  inputtext: {
    root: {
      class: [
        'w-full px-4 py-3 rounded-lg border border-[var(--color-border)]',
        'bg-[var(--color-surface-raised)] text-[var(--color-text-primary)]',
        'font-body text-base placeholder:text-[var(--color-text-disabled)]',
        'transition-all duration-150',
        'focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'min-h-[48px]',
      ],
    },
  },

  listbox: {
    root: { class: 'overflow-y-auto' },
    list: { class: 'list-none m-0 p-0' },
    item: {
      class: [
        'px-4 py-3 cursor-pointer flex items-center gap-3',
        'text-[var(--color-text-primary)] font-body text-base',
        'hover:bg-[var(--color-surface)] transition-colors duration-150',
        'focus-visible:outline-none focus-visible:bg-[var(--color-surface)]',
      ],
    },
  },

  tabview: {
    root: { class: 'flex flex-col' },
    navContainer: { class: 'overflow-x-auto' },
    nav: { class: 'flex gap-1 border-b border-[var(--color-border)] px-4' },
    tab: { class: 'relative' },
    tabpanel: { class: 'pt-4' },
    headerAction: ({ context }: { context: Record<string, unknown> }) => ({
      class: [
        'px-4 py-3 font-body font-semibold text-sm whitespace-nowrap cursor-pointer',
        'border-b-2 transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
        context.active
          ? 'text-teal-500 border-teal-500'
          : 'text-[var(--color-text-secondary)] border-transparent hover:text-[var(--color-text-primary)]',
      ],
    }),
  },

  tooltip: {
    root: {
      class: [
        'px-3 py-1.5 rounded-lg text-xs font-body',
        'bg-neutral-700 dark:bg-neutral-200 text-white dark:text-neutral-900',
        'shadow-lg z-[9999] pointer-events-none',
      ],
    },
  },
}
