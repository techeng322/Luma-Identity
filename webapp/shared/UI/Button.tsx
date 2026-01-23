'use client'

import { ButtonHTMLAttributes, ReactNode } from 'react'
import clsx from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'none'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  const baseStyles =
    'font-medium rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary:
      'bg-white text-blue-600 border border-gray-300 hover:bg-gray-50 hover:border-blue-500 shadow-sm hover:shadow-md',
    secondary: 'bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 hover:border-blue-700 shadow-sm hover:shadow-md',
    ghost: 'text-gray-700 hover:text-blue-600 hover:bg-gray-100/50',
    none: '',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-8 py-3.5 text-lg',
  }

  return (
    <button
      className={clsx(baseStyles, variants[variant], sizes[size], 'active:scale-95 transition-transform', className)}
      {...props}
    >
      {children}
    </button>
  )
}

