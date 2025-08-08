import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../utils/cn';
import { motion } from 'framer-motion';

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800",
        secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700",
        outline: "border border-primary-600 text-primary-600 hover:bg-primary-50 dark:border-primary-400 dark:text-primary-400 dark:hover:bg-primary-900/20",
        ghost: "text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-900/20",
        danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
        success: "bg-green-600 text-white hover:bg-green-700 active:bg-green-800",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 py-2",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
      isLoading: {
        true: "relative text-transparent transition-none hover:text-transparent",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      isLoading: false
    },
  }
);

const Button = React.forwardRef(
  ({ className, variant, size, isLoading, children, animate = true, asChild = false, ...props }, ref) => {
    const Comp = asChild ? React.Fragment : (animate ? motion.button : 'button');
    const animateProps = animate && !asChild ? {
      whileHover: { scale: 1.02 },
      whileTap: { scale: 0.98 },
      transition: { duration: 0.2 }
    } : {};

    if (asChild) {
      // Jika asChild true, kita akan memodifikasi child element (biasanya <a> atau <Link>)
      // dengan menambahkan className dan props lainnya
      const child = React.Children.only(children);
      return React.cloneElement(child, {
        ref,
        className: cn(buttonVariants({ variant, size, isLoading, className }), child.props.className),
        ...props
      });
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, isLoading, className }))}
        ref={ref}
        {...animateProps}
        {...props}
      >
        {isLoading && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          </div>
        )}
        {children}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };